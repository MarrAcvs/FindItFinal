// Guarda un nuevo usuario
export function registrarUsuario(nombre, correo, contraseña) {
  const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];

  // Revisar si el correo ya existe
  const usuarioExistente = usuarios.find(
    (usuario) => usuario.correo === correo
  );

  if (usuarioExistente) {
    return {
      ok: false,
      mensaje: 'Ya existe una cuenta con ese correo.'
    };
  }

  const nuevoUsuario = {
    id: Date.now(),
    nombre,
    correo,
    contraseña
  };

  usuarios.push(nuevoUsuario);

  localStorage.setItem('usuarios', JSON.stringify(usuarios));

  return {
    ok: true,
    mensaje: 'Cuenta creada correctamente.'
  };
}


// Comprueba correo y contraseña
export function iniciarSesion(correo, contraseña) {
  const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];

  const usuario = usuarios.find(
    (usuario) =>
      usuario.correo === correo &&
      usuario.contraseña === contraseña
  );

  if (!usuario) {
    return {
      ok: false,
      mensaje: 'Correo o contraseña incorrectos.'
    };
  }

  // Guardamos quién inició sesión
  localStorage.setItem(
    'usuarioActual',
    JSON.stringify(usuario)
  );

  return {
    ok: true,
    usuario
  };
}


// Obtener usuario actualmente conectado
export function obtenerUsuarioActual() {
  const usuario = localStorage.getItem('usuarioActual');

  if (!usuario) {
    return null;
  }

  return JSON.parse(usuario);
}


// Cerrar sesión
export function cerrarSesion() {
  localStorage.removeItem('usuarioActual');
}