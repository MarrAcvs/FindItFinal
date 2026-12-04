
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { iniciarSesionAdmin } from "../servicios/almacenamiento";
import "./AdminLogin.css";

function AdminLogin() {
  const navigate = useNavigate();
  const [correo, setCorreo] = useState("");
  const [contraseña, setContraseña] = useState("");

  async function iniciarSesion(e) {
    e.preventDefault();

    if (!correo.trim() || !contraseña.trim()) {
      alert("Completa los dos campos.");
      return;
    }

    try {
      await iniciarSesionAdmin({ correo, password: contraseña });
      navigate("/admin");
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <main className="admin-login-page">
      <form className="admin-login-card" onSubmit={iniciarSesion}>
        <h1>FindIt</h1>
        <h2>Acceso administrativo</h2>
        <p>Ingresa para administrar la plataforma</p>

        <label>Correo administrativo</label>
        <input
          type="email"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          placeholder="Correo electrónico"
          required
        />

        <label>Contraseña</label>
        <input
          type="password"
          value={contraseña}
          onChange={(e) => setContraseña(e.target.value)}
          placeholder="Contraseña"
          required
        />

        <button type="submit">Iniciar sesión</button>
        <button
          type="button"
          className="admin-login-back"
          onClick={() => navigate("/login")}
        >
          Volver al inicio de sesión
        </button>
      </form>
    </main>
  );
}

export default AdminLogin;
