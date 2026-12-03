
const CLAVES = {
  usuarios: "findit_usuarios",
  sesion: "findit_sesion",
  objetos: "findit_objetos",
};

function leer(clave, inicial = []) {
  try {
    return JSON.parse(localStorage.getItem(clave)) ?? inicial;
  } catch {
    return inicial;
  }
}

function guardar(clave, valor) {
  localStorage.setItem(clave, JSON.stringify(valor));
}

export function obtenerUsuarios() {
  return leer(CLAVES.usuarios);
}

export function registrarUsuario({ nombre, correo, password }) {
  const usuarios = obtenerUsuarios();
  const email = correo.trim().toLowerCase();

  if (usuarios.some((u) => u.correo === email)) {
    throw new Error("Ya existe una cuenta con ese correo.");
  }

  const usuario = {
    id: crypto.randomUUID(),
    nombre: nombre.trim(),
    correo: email,
    password,
  };

  guardar(CLAVES.usuarios, [...usuarios, usuario]);

  guardar(CLAVES.sesion, {
    id: usuario.id,
    nombre: usuario.nombre,
    correo: usuario.correo,
  });

  return usuario;
}

export function iniciarSesion({ correo, password }) {
  const email = correo.trim().toLowerCase();

  const usuario = obtenerUsuarios().find(
    (u) => u.correo === email && u.password === password
  );

  if (!usuario) {
    throw new Error("Correo o contraseña incorrectos.");
  }

  const sesion = {
    id: usuario.id,
    nombre: usuario.nombre,
    correo: usuario.correo,
  };

  guardar(CLAVES.sesion, sesion);

  return sesion;
}

export function obtenerSesion() {
  return leer(CLAVES.sesion, null);
}

export function cerrarSesion() {
  localStorage.removeItem(CLAVES.sesion);
}

export function actualizarPerfil(datos) {
  const sesion = obtenerSesion();

  if (!sesion) {
    throw new Error("Inicia sesión primero.");
  }

  const usuarios = obtenerUsuarios().map((u) =>
    u.id === sesion.id
      ? { ...u, nombre: datos.nombre.trim() }
      : u
  );

  guardar(CLAVES.usuarios, usuarios);

  const nuevaSesion = {
    ...sesion,
    nombre: datos.nombre.trim(),
  };

  guardar(CLAVES.sesion, nuevaSesion);

  return nuevaSesion;
}

export function obtenerObjetos() {
  return leer(CLAVES.objetos);
}

export function guardarObjeto(objeto) {
  const objetos = obtenerObjetos();

  guardar(CLAVES.objetos, [objeto, ...objetos]);
}

export function actualizarObjeto(id, cambios) {
  const objetos = obtenerObjetos().map((o) =>
    o.id === id ? { ...o, ...cambios } : o
  );

  guardar(CLAVES.objetos, objetos);
}

export function eliminarObjeto(id) {
  const objetos = obtenerObjetos().filter((o) => o.id !== id);

  guardar(CLAVES.objetos, objetos);
}

export function actualizarUsuario(id, cambios) {
  const usuarios = obtenerUsuarios().map((u) =>
    u.id === id ? { ...u, ...cambios } : u
  );

  guardar(CLAVES.usuarios, usuarios);
}

export function eliminarUsuario(id) {
  const usuarios = obtenerUsuarios().filter((u) => u.id !== id);

  guardar(CLAVES.usuarios, usuarios);
}
