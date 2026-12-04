
import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import {
  obtenerDatosAdmin,
  obtenerTokenAdmin,
  cerrarSesionAdmin,
  actualizarObjetoAdmin as actualizarObjeto,
  eliminarObjetoAdmin as eliminarObjeto,
  actualizarUsuario,
  eliminarUsuario,
} from "../servicios/almacenamiento";

import "./Admin.css";

function Admin() {
  const navigate = useNavigate();

  const [pestaña, setPestaña] = useState("Resumen");
  const [publicaciones, setPublicaciones] = useState([]);
  const [usuarios, setUsuarios] = useState([]);

  async function cargarDatos() {
    try {
      const datos = await obtenerDatosAdmin();
      setPublicaciones(datos.objetos);
      setUsuarios(datos.usuarios);
    } catch (err) {
      if (err.status === 401) navigate("/admin-login");
    }
  }

  useEffect(() => {
    cargarDatos();

    const intervalo = setInterval(cargarDatos, 15000);
    return () => clearInterval(intervalo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!obtenerTokenAdmin()) {
    return <Navigate to="/admin-login" replace />;
  }

  function editarPublicacion(id) {
    const objeto = publicaciones.find((item) => item.id === id);

    if (!objeto) return;

    const nombre = prompt(
      "Nuevo nombre del objeto:",
      objeto.nombre
    );

    if (!nombre || !nombre.trim()) return;

    actualizarObjeto(id, {
      nombre: nombre.trim(),
    }).then(cargarDatos, (e) => alert(e.message));
  }

  function borrarPublicacion(id) {
    if (
      window.confirm("¿Seguro que quieres eliminar esta publicación?")
    ) {
      eliminarObjeto(id).then(cargarDatos, (e) => alert(e.message));
    }
  }

  function editarUsuario(id) {
    const usuario = usuarios.find((item) => item.id === id);

    if (!usuario) return;

    const nombre = prompt("Nuevo nombre:", usuario.nombre);

    if (!nombre || !nombre.trim()) return;

    const correo = prompt("Nuevo correo:", usuario.correo);

    if (!correo || !correo.trim()) return;

    const email = correo.trim().toLowerCase();

    const correoExiste = usuarios.some(
      (u) => u.id !== id && u.correo === email
    );

    if (correoExiste) {
      alert("Ese correo ya está registrado.");
      return;
    }

    actualizarUsuario(id, {
      nombre: nombre.trim(),
      correo: email,
    }).then(cargarDatos, (e) => alert(e.message));
  }

  function borrarUsuario(id) {
    if (
      window.confirm(
        "¿Seguro que quieres eliminar esta cuenta? Sus publicaciones no se eliminarán"
      )
    ) {
      eliminarUsuario(id).then(cargarDatos, (e) => alert(e.message));
    }
  }

  function cerrarSesion() {
    cerrarSesionAdmin();
    navigate("/admin-login");
  }

  function nombreUsuario(objeto) {
    const usuario = usuarios.find(
      (u) => u.id === objeto.usuarioId
    );

    return (
      usuario?.nombre ||
      objeto.correoUsuario ||
      "Usuario no disponible"
    );
  }

  const publicacionesActivas = publicaciones.filter(
    (p) => p.estado === "activo"
  );

  const publicacionesEncontradas = publicaciones.filter(
    (p) => p.estado === "encontrado"
  );

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <h1 className="admin-logo">FindIt</h1>

        <p className="admin-label">
          PANEL ADMINISTRATIVO
        </p>

        <nav className="admin-nav">
          {[
            "Resumen",
            "Publicaciones",
            "Usuarios",
            "Configuración",
          ].map((item) => (
            <button
              key={item}
              className={
                pestaña === item ? "admin-nav-active" : ""
              }
              onClick={() => setPestaña(item)}
            >
              {item}
            </button>
          ))}
        </nav>

        <button
          className="admin-logout"
          onClick={cerrarSesion}
        >
          Cerrar sesión
        </button>
      </aside>

      <main className="admin-content">
        <header className="admin-header">
          <div>
            <h2>Panel de administración</h2>
            <p>
              Bienvenido al sistema de gestión de FindIt
            </p>
          </div>

          <span className="admin-badge">
            Administrador
          </span>
        </header>

        {pestaña === "Resumen" && (
          <section>
            <h2 className="admin-section-title">
              Resumen general
            </h2>

            <div className="admin-stats">
              <article className="admin-stat-card">
                <span>Usuarios registrados</span>
                <strong>{usuarios.length}</strong>
              </article>

              <article className="admin-stat-card">
                <span>Publicaciones totales</span>
                <strong>{publicaciones.length}</strong>
              </article>

              <article className="admin-stat-card">
                <span>Publicaciones activas</span>
                <strong>{publicacionesActivas.length}</strong>
              </article>

              <article className="admin-stat-card">
                <span>Objetos encontrados</span>
                <strong>{publicacionesEncontradas.length}</strong>
              </article>
            </div>

            <div className="admin-panel">
              <h3>Actividad reciente</h3>

              <p>
                Actualmente hay {publicaciones.length} publicaciones
                y {usuarios.length} usuarios registrados.
              </p>

              <button
                onClick={() => setPestaña("Publicaciones")}
              >
                Ver publicaciones
              </button>

              <button
                onClick={() => setPestaña("Usuarios")}
              >
                Ver usuarios
              </button>
            </div>
          </section>
        )}

        {pestaña === "Publicaciones" && (
          <section>
            <h2 className="admin-section-title">
              Administrar publicaciones
            </h2>

            <p className="admin-description">
              Aquí aparecen los objetos publicados por todos
              los estudiantes.
            </p>

            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Objeto</th>
                    <th>Categoría</th>
                    <th>Zona</th>
                    <th>Fecha</th>
                    <th>Usuario</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>

                <tbody>
                  {publicaciones.map((item) => (
                    <tr key={item.id}>
                      <td>{item.nombre}</td>
                      <td>{item.categoria}</td>
                      <td>{item.zona}</td>
                      <td>{item.fecha}</td>
                      <td>{nombreUsuario(item)}</td>

                      <td>
                        <span className="admin-status">
                          {item.estado}
                        </span>
                      </td>

                      <td>
                        <div className="admin-actions">
                          <button
                            onClick={() =>
                              editarPublicacion(item.id)
                            }
                          >
                            Editar
                          </button>

                          <button
                            onClick={() =>
                              borrarPublicacion(item.id)
                            }
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {publicaciones.length === 0 && (
                <p className="vacio">
                  Todavía no hay publicaciones registradas.
                </p>
              )}
            </div>
          </section>
        )}

        {pestaña === "Usuarios" && (
          <section>
            <h2 className="admin-section-title">
              Administrar usuarios
            </h2>

            <p className="admin-description">
              Consulta y administra las cuentas registradas en FindIt.
            </p>

            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Correo electrónico</th>
                    <th>Acciones</th>
                  </tr>
                </thead>

                <tbody>
                  {usuarios.map((usuario) => (
                    <tr key={usuario.id}>
                      <td>{usuario.nombre}</td>
                      <td>{usuario.correo}</td>

                      <td>
                        <div className="admin-actions">
                          <button
                            onClick={() =>
                              editarUsuario(usuario.id)
                            }
                          >
                            Editar
                          </button>

                          <button
                            onClick={() =>
                              borrarUsuario(usuario.id)
                            }
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {usuarios.length === 0 && (
                <p className="vacio">
                  Todavía no hay usuarios registrados.
                </p>
              )}
            </div>
          </section>
        )}

        {pestaña === "Configuración" && (
          <section>
            <h2 className="admin-section-title">
              Configuración
            </h2>

            <div className="admin-panel">
              <h3>Cuenta administrativa</h3>

              <p>Plataforma: FindIt</p>
              <p>Tipo de cuenta: Administrador</p>
              <p>Panel: Administración general</p>

              <button onClick={cerrarSesion}>
                Cerrar sesión
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default Admin;
