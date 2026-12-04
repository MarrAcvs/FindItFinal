import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MapPin } from "lucide-react";
import "./Login.css";
import logoImg from "../assets/logo.png";
import { iniciarSesion } from "../servicios/almacenamiento";

function Login() {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();


  const [enviando, setEnviando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setError("");
    setEnviando(true);
    try {
      await iniciarSesion({ correo, password });
      navigate("/inicio");
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-panel">
        <Link to="/login" className="login-brand"><MapPin size={52} fill="currentColor"/><span>FindIt</span></Link>
        <div className="login-content">
          <section className="login-logo">
            <h1>Objetos perdidos,<br/>encuentros reales</h1>
            <img src={logoImg} alt="Ilustración de FindIt" className="login-illustration"/>
          </section>

          <section className="login-card">
            <div className="login-tabs">
              <span className="login-tab active">Iniciar sesión</span>
              <Link className="login-tab" to="/registro">Registrarse</Link>
            </div>
            
            <div className="login-heading"><h2>Ingresa a tu cuenta</h2><p>con tu correo institucional*</p></div>
            <form className="login-form" onSubmit={enviar}>
              <input type="email" placeholder="Correo electrónico" value={correo} onChange={(e)=>setCorreo(e.target.value)} required/>
              <input type="password" placeholder="Contraseña" value={password} onChange={(e)=>setPassword(e.target.value)} required/>
              {error && <p className="form-error">{error}</p>}
              <button type="submit" className="login-submit" disabled={enviando}>{enviando ? "Entrando..." : "Iniciar sesión"}</button>
            </form>
            <p className="login-register">¿No tienes cuenta? <Link to="/registro">Regístrate</Link></p>
          </section>
        </div>
      </section>
    </main>
  );
}

export default Login;