// Cliente de la API de FindIt. Los usuarios y las publicaciones se guardan en
// la base de datos del servidor, así que todos los visitantes ven los mismos
// datos. En el navegador solo se guarda la sesión (el token de acceso).

const CLAVE_SESION = "findit_sesion";
const CLAVE_ADMIN = "finditAdminToken";

async function pedir(ruta, { metodo = "GET", cuerpo, token } = {}) {
  const headers = {};
  if (cuerpo !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let respuesta;
  try {
    respuesta = await fetch(ruta, {
      method: metodo,
      headers,
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
    });
  } catch {
    throw new Error("No se pudo conectar con el servidor.");
  }

  const datos = await respuesta.json().catch(() => ({}));

  if (!respuesta.ok) {
    const error = new Error(datos.error || "Ocurrió un error. Intenta de nuevo.");
    error.status = respuesta.status;
    throw error;
  }

  return datos;
}

// ---------- sesión de usuario ----------

export function obtenerSesion() {
  try {
    const sesion = JSON.parse(localStorage.getItem(CLAVE_SESION));
    return sesion?.token ? sesion : null;
  } catch {
    return null;
  }
}

function guardarSesion(sesion) {
  localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
  return sesion;
}

function tokenUsuario() {
  const sesion = obtenerSesion();
  if (!sesion) throw new Error("Inicia sesión primero.");
  return sesion.token;
}

// Si el servidor rechaza el token (sesión vencida o cuenta eliminada), se
// cierra la sesión local para que la persona vuelva a iniciarla.
async function pedirComoUsuario(ruta, opciones = {}) {
  try {
    return await pedir(ruta, { ...opciones, token: tokenUsuario() });
  } catch (err) {
    if (err.status === 401) localStorage.removeItem(CLAVE_SESION);
    throw err;
  }
}

export async function registrarUsuario({ nombre, correo, password }) {
  const sesion = await pedir("/api/registro", {
    metodo: "POST",
    cuerpo: { nombre, correo, password },
  });
  return guardarSesion(sesion);
}

export async function iniciarSesion({ correo, password }) {
  const sesion = await pedir("/api/login", {
    metodo: "POST",
    cuerpo: { correo, password },
  });
  return guardarSesion(sesion);
}

export function cerrarSesion() {
  const sesion = obtenerSesion();
  localStorage.removeItem(CLAVE_SESION);
  if (sesion) {
    pedir("/api/logout", { metodo: "POST", token: sesion.token }).catch(() => {});
  }
}

export async function actualizarPerfil({ nombre }) {
  const sesion = await pedirComoUsuario("/api/perfil", {
    metodo: "PATCH",
    cuerpo: { nombre },
  });
  return guardarSesion(sesion);
}

// ---------- publicaciones ----------

export function obtenerObjetos() {
  return pedir("/api/objetos");
}

export function obtenerMisObjetos() {
  return pedirComoUsuario("/api/mis-objetos");
}

export function guardarObjeto(objeto) {
  return pedirComoUsuario("/api/objetos", { metodo: "POST", cuerpo: objeto });
}

export function actualizarObjeto(id, cambios) {
  return pedirComoUsuario(`/api/objetos/${encodeURIComponent(id)}`, {
    metodo: "PATCH",
    cuerpo: cambios,
  });
}

export function eliminarObjeto(id) {
  return pedirComoUsuario(`/api/objetos/${encodeURIComponent(id)}`, {
    metodo: "DELETE",
  });
}

// ---------- administración ----------

export function obtenerTokenAdmin() {
  return sessionStorage.getItem(CLAVE_ADMIN);
}

export async function iniciarSesionAdmin({ correo, password }) {
  const { token } = await pedir("/api/admin/login", {
    metodo: "POST",
    cuerpo: { correo, password },
  });
  sessionStorage.setItem(CLAVE_ADMIN, token);
}

export function cerrarSesionAdmin() {
  const token = obtenerTokenAdmin();
  sessionStorage.removeItem(CLAVE_ADMIN);
  if (token) pedir("/api/logout", { metodo: "POST", token }).catch(() => {});
}

async function pedirComoAdmin(ruta, opciones = {}) {
  try {
    return await pedir(ruta, { ...opciones, token: obtenerTokenAdmin() });
  } catch (err) {
    if (err.status === 401) sessionStorage.removeItem(CLAVE_ADMIN);
    throw err;
  }
}

export function obtenerDatosAdmin() {
  return pedirComoAdmin("/api/admin/datos");
}

export function actualizarObjetoAdmin(id, cambios) {
  return pedirComoAdmin(`/api/objetos/${encodeURIComponent(id)}`, {
    metodo: "PATCH",
    cuerpo: cambios,
  });
}

export function eliminarObjetoAdmin(id) {
  return pedirComoAdmin(`/api/objetos/${encodeURIComponent(id)}`, {
    metodo: "DELETE",
  });
}

export function actualizarUsuario(id, cambios) {
  return pedirComoAdmin(`/api/admin/usuarios/${encodeURIComponent(id)}`, {
    metodo: "PATCH",
    cuerpo: cambios,
  });
}

export function eliminarUsuario(id) {
  return pedirComoAdmin(`/api/admin/usuarios/${encodeURIComponent(id)}`, {
    metodo: "DELETE",
  });
}
