import { Hono, type Context as HonoContext } from "hono";
import { getStore } from "@netlify/blobs";
import { and, desc, eq, ne } from "drizzle-orm";
import { randomBytes, randomUUID, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";

import { db } from "../../db/index.js";
import { objetos, sesiones, usuarios } from "../../db/schema.js";

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  keylen: number
) => Promise<Buffer>;

const fotos = getStore("fotos");

const DURACION_SESION_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_FOTO_BYTES = 2 * 1024 * 1024;
const ESTADOS = ["activo", "encontrado"];

type Sesion = { usuarioId: string | null; esAdmin: boolean };

// ---------- utilidades ----------

class ErrorApi extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

function texto(valor: unknown, campo: string, max = 200, requerido = true): string {
  const limpio = typeof valor === "string" ? valor.trim() : "";
  if (requerido && !limpio) throw new ErrorApi(400, `Falta el campo ${campo}.`);
  if (limpio.length > max) throw new ErrorApi(400, `El campo ${campo} es demasiado largo.`);
  return limpio;
}

function normalizarCorreo(valor: unknown): string {
  const correo = texto(valor, "correo", 200).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    throw new ErrorApi(400, "El correo no es válido.");
  }
  return correo;
}

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, 64);
  return `${salt.toString("hex")}:${hash.toString("hex")}`;
}

async function verificarPassword(password: string, guardado: string): Promise<boolean> {
  const [saltHex, hashHex] = guardado.split(":");
  if (!saltHex || !hashHex) return false;
  const esperado = Buffer.from(hashHex, "hex");
  const hash = await scryptAsync(password, Buffer.from(saltHex, "hex"), esperado.length);
  return timingSafeEqual(hash, esperado);
}

function iguales(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

async function crearSesion(usuarioId: string | null, esAdmin = false): Promise<string> {
  const token = randomBytes(32).toString("hex");
  await db.insert(sesiones).values({ token, usuarioId, esAdmin });
  return token;
}

function tokenDe(c: HonoContext): string | null {
  const header = c.req.header("authorization") || "";
  const [tipo, token] = header.split(" ");
  return tipo === "Bearer" && token ? token : null;
}

async function obtenerSesion(c: HonoContext): Promise<Sesion | null> {
  const token = tokenDe(c);
  if (!token) return null;
  const [fila] = await db.select().from(sesiones).where(eq(sesiones.token, token));
  if (!fila) return null;
  if (Date.now() - fila.creado.getTime() > DURACION_SESION_MS) {
    await db.delete(sesiones).where(eq(sesiones.token, token));
    return null;
  }
  return { usuarioId: fila.usuarioId, esAdmin: fila.esAdmin };
}

async function requerirUsuario(c: HonoContext): Promise<string> {
  const sesion = await obtenerSesion(c);
  if (!sesion?.usuarioId) throw new ErrorApi(401, "Inicia sesión primero.");
  return sesion.usuarioId;
}

async function requerirAdmin(c: HonoContext): Promise<void> {
  const sesion = await obtenerSesion(c);
  if (!sesion?.esAdmin) throw new ErrorApi(401, "Acceso de administrador requerido.");
}

async function leerJson(c: HonoContext): Promise<Record<string, unknown>> {
  try {
    const cuerpo = await c.req.json();
    return cuerpo && typeof cuerpo === "object" ? cuerpo : {};
  } catch {
    throw new ErrorApi(400, "Solicitud no válida.");
  }
}

async function guardarFoto(dataUrl: unknown): Promise<string | null> {
  if (typeof dataUrl !== "string" || !dataUrl) return null;
  const coincide = /^data:(image\/[a-z0-9.+-]+);base64,(.+)$/i.exec(dataUrl);
  if (!coincide) throw new ErrorApi(400, "La foto no es válida.");
  const bytes = Buffer.from(coincide[2], "base64");
  if (bytes.length > MAX_FOTO_BYTES) {
    throw new ErrorApi(400, "La imagen debe pesar menos de 2 MB.");
  }
  const clave = randomUUID();
  await fotos.set(clave, new Uint8Array(bytes).buffer, {
    metadata: { contentType: coincide[1].toLowerCase() },
  });
  return clave;
}

type FilaObjeto = typeof objetos.$inferSelect;

function objetoPublico(o: FilaObjeto) {
  return {
    id: o.id,
    nombre: o.nombre,
    descripcion: o.descripcion,
    categoria: o.categoria,
    zona: o.zona,
    fecha: o.fecha,
    foto: o.fotoClave ? `/api/fotos/${o.fotoClave}` : "",
    estado: o.estado,
    usuarioId: o.usuarioId,
  };
}

function datosSesion(u: { id: string; nombre: string; correo: string }, token: string) {
  return { id: u.id, nombre: u.nombre, correo: u.correo, token };
}

// ---------- aplicación ----------

const app = new Hono();

app.onError((err, c) => {
  if (err instanceof ErrorApi) {
    return c.json({ error: err.message }, err.status as 400);
  }
  console.error(err);
  return c.json({ error: "Ocurrió un error en el servidor." }, 500);
});

// Cuentas de usuario

app.post("/api/registro", async (c) => {
  const cuerpo = await leerJson(c);
  const nombre = texto(cuerpo.nombre, "nombre", 80);
  const correo = normalizarCorreo(cuerpo.correo);
  const password = typeof cuerpo.password === "string" ? cuerpo.password : "";
  if (password.length < 6) {
    throw new ErrorApi(400, "La contraseña debe tener al menos 6 caracteres.");
  }

  const [existente] = await db.select({ id: usuarios.id }).from(usuarios).where(eq(usuarios.correo, correo));
  if (existente) throw new ErrorApi(409, "Ya existe una cuenta con ese correo.");

  const usuario = { id: randomUUID(), nombre, correo, passwordHash: await hashPassword(password) };
  await db.insert(usuarios).values(usuario);
  const token = await crearSesion(usuario.id);
  return c.json(datosSesion(usuario, token), 201);
});

app.post("/api/login", async (c) => {
  const cuerpo = await leerJson(c);
  const correo = typeof cuerpo.correo === "string" ? cuerpo.correo.trim().toLowerCase() : "";
  const password = typeof cuerpo.password === "string" ? cuerpo.password : "";

  const [usuario] = await db.select().from(usuarios).where(eq(usuarios.correo, correo));
  if (!usuario || !(await verificarPassword(password, usuario.passwordHash))) {
    throw new ErrorApi(401, "Correo o contraseña incorrectos.");
  }
  const token = await crearSesion(usuario.id);
  return c.json(datosSesion(usuario, token));
});

app.post("/api/logout", async (c) => {
  const token = tokenDe(c);
  if (token) await db.delete(sesiones).where(eq(sesiones.token, token));
  return c.json({ ok: true });
});

app.get("/api/sesion", async (c) => {
  const usuarioId = await requerirUsuario(c);
  const [usuario] = await db.select().from(usuarios).where(eq(usuarios.id, usuarioId));
  if (!usuario) throw new ErrorApi(401, "Inicia sesión primero.");
  return c.json(datosSesion(usuario, tokenDe(c)!));
});

app.patch("/api/perfil", async (c) => {
  const usuarioId = await requerirUsuario(c);
  const cuerpo = await leerJson(c);
  const nombre = texto(cuerpo.nombre, "nombre", 80);
  const [usuario] = await db
    .update(usuarios)
    .set({ nombre })
    .where(eq(usuarios.id, usuarioId))
    .returning();
  return c.json(datosSesion(usuario, tokenDe(c)!));
});

// Publicaciones

app.get("/api/objetos", async (c) => {
  const lista = await db
    .select()
    .from(objetos)
    .where(eq(objetos.estado, "activo"))
    .orderBy(desc(objetos.creado));
  return c.json(lista.map(objetoPublico));
});

app.get("/api/mis-objetos", async (c) => {
  const usuarioId = await requerirUsuario(c);
  const lista = await db
    .select()
    .from(objetos)
    .where(eq(objetos.usuarioId, usuarioId))
    .orderBy(desc(objetos.creado));
  return c.json(lista.map(objetoPublico));
});

app.post("/api/objetos", async (c) => {
  const usuarioId = await requerirUsuario(c);
  const cuerpo = await leerJson(c);
  const [usuario] = await db.select().from(usuarios).where(eq(usuarios.id, usuarioId));

  const nuevo = {
    id: randomUUID(),
    nombre: texto(cuerpo.nombre, "nombre", 60),
    descripcion: texto(cuerpo.descripcion, "descripción", 2000),
    categoria: texto(cuerpo.categoria, "categoría", 60),
    zona: texto(cuerpo.zona, "zona", 60),
    fecha: texto(cuerpo.fecha, "fecha", 20),
    fotoClave: await guardarFoto(cuerpo.foto),
    estado: "activo",
    usuarioId,
    correoUsuario: usuario?.correo ?? null,
  };
  const [creado] = await db.insert(objetos).values(nuevo).returning();
  return c.json(objetoPublico(creado), 201);
});

async function puedeModificar(c: HonoContext, objeto: FilaObjeto): Promise<boolean> {
  const sesion = await obtenerSesion(c);
  if (!sesion) throw new ErrorApi(401, "Inicia sesión primero.");
  return sesion.esAdmin || (sesion.usuarioId !== null && sesion.usuarioId === objeto.usuarioId);
}

app.patch("/api/objetos/:id", async (c) => {
  const id = c.req.param("id");
  const [objeto] = await db.select().from(objetos).where(eq(objetos.id, id));
  if (!objeto) throw new ErrorApi(404, "La publicación no existe.");
  if (!(await puedeModificar(c, objeto))) throw new ErrorApi(403, "No puedes modificar esta publicación.");

  const cuerpo = await leerJson(c);
  const cambios: Partial<FilaObjeto> = {};
  if ("nombre" in cuerpo) cambios.nombre = texto(cuerpo.nombre, "nombre", 60);
  if ("descripcion" in cuerpo) cambios.descripcion = texto(cuerpo.descripcion, "descripción", 2000, false);
  if ("categoria" in cuerpo) cambios.categoria = texto(cuerpo.categoria, "categoría", 60);
  if ("zona" in cuerpo) cambios.zona = texto(cuerpo.zona, "zona", 60);
  if ("estado" in cuerpo) {
    const estado = texto(cuerpo.estado, "estado", 20);
    if (!ESTADOS.includes(estado)) throw new ErrorApi(400, "Estado no válido.");
    cambios.estado = estado;
  }
  if (!Object.keys(cambios).length) return c.json(objetoPublico(objeto));

  const [actualizado] = await db.update(objetos).set(cambios).where(eq(objetos.id, id)).returning();
  return c.json(objetoPublico(actualizado));
});

app.delete("/api/objetos/:id", async (c) => {
  const id = c.req.param("id");
  const [objeto] = await db.select().from(objetos).where(eq(objetos.id, id));
  if (!objeto) return c.json({ ok: true });
  if (!(await puedeModificar(c, objeto))) throw new ErrorApi(403, "No puedes eliminar esta publicación.");

  await db.delete(objetos).where(eq(objetos.id, id));
  if (objeto.fotoClave) await fotos.delete(objeto.fotoClave);
  return c.json({ ok: true });
});

app.get("/api/fotos/:clave", async (c) => {
  const resultado = await fotos.getWithMetadata(c.req.param("clave"), { type: "arrayBuffer" });
  if (!resultado) return c.text("No encontrada", 404);
  return new Response(resultado.data, {
    headers: {
      "Content-Type": String(resultado.metadata.contentType || "application/octet-stream"),
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
});

// Administración

app.post("/api/admin/login", async (c) => {
  const adminCorreo = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "";
  if (!adminCorreo || !adminPassword) {
    throw new ErrorApi(503, "El acceso de administrador no está configurado.");
  }

  const cuerpo = await leerJson(c);
  const correo = typeof cuerpo.correo === "string" ? cuerpo.correo.trim().toLowerCase() : "";
  const password = typeof cuerpo.password === "string" ? cuerpo.password : "";

  const correoOk = iguales(correo, adminCorreo);
  const passwordOk = iguales(password, adminPassword);
  if (!correoOk || !passwordOk) {
    throw new ErrorApi(401, "Correo o contraseña de administrador incorrectos.");
  }
  return c.json({ token: await crearSesion(null, true) });
});

app.get("/api/admin/datos", async (c) => {
  await requerirAdmin(c);
  const [listaUsuarios, listaObjetos] = await Promise.all([
    db
      .select({ id: usuarios.id, nombre: usuarios.nombre, correo: usuarios.correo })
      .from(usuarios)
      .orderBy(desc(usuarios.creado)),
    db.select().from(objetos).orderBy(desc(objetos.creado)),
  ]);
  return c.json({
    usuarios: listaUsuarios,
    objetos: listaObjetos.map((o) => ({ ...objetoPublico(o), correoUsuario: o.correoUsuario })),
  });
});

app.patch("/api/admin/usuarios/:id", async (c) => {
  await requerirAdmin(c);
  const id = c.req.param("id");
  const cuerpo = await leerJson(c);
  const nombre = texto(cuerpo.nombre, "nombre", 80);
  const correo = normalizarCorreo(cuerpo.correo);

  const [otro] = await db
    .select({ id: usuarios.id })
    .from(usuarios)
    .where(and(eq(usuarios.correo, correo), ne(usuarios.id, id)));
  if (otro) throw new ErrorApi(409, "Ese correo ya está registrado.");

  const [actualizado] = await db
    .update(usuarios)
    .set({ nombre, correo })
    .where(eq(usuarios.id, id))
    .returning({ id: usuarios.id, nombre: usuarios.nombre, correo: usuarios.correo });
  if (!actualizado) throw new ErrorApi(404, "El usuario no existe.");
  return c.json(actualizado);
});

app.delete("/api/admin/usuarios/:id", async (c) => {
  await requerirAdmin(c);
  await db.delete(usuarios).where(eq(usuarios.id, c.req.param("id")));
  return c.json({ ok: true });
});

app.all("/api/*", (c) => c.json({ error: "Ruta no encontrada." }, 404));

// Cualquier otra ruta desconocida vuelve a la página de inicio de la app.
app.all("*", (c) => c.redirect("/inicio", 302));

export default app;
