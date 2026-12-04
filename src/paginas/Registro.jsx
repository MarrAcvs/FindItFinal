import { useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import { MapPin } from "lucide-react";

import "./Registro.css";

import logoImg from "../assets/logo.png";

import { registrarUsuario } from "../servicios/almacenamiento";

 

function Registro() {

  const [nombre, setNombre] = useState("");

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
      await registrarUsuario({ nombre, correo, password });
      navigate("/inicio");
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

 

  return (

    <main className="registro-page">

      <section className="registro-panel">

        <Link to="/registro" className="registro-brand"><MapPin size={52} fill="currentColor"/><span>FindIt</span></Link>

        <div className="registro-content">

          <section className="registro-logo">

            <h1>Objetos perdidos,<br/>encuentros reales</h1>

            <img src={logoImg} alt="Ilustración de FindIt" className="registro-illustration"/>

          </section>

          <section className="registro-card">

            <div className="registro-tabs">

              <Link className="registro-tab" to="/login">Iniciar sesión</Link>

              <span className="registro-tab active">Registrarse</span>

            </div>

            <div className="registro-heading"><h2>Crea tu cuenta</h2><p>con tu correo institucional*</p></div>

            <form className="registro-form" onSubmit={enviar}>

              <input type="text" placeholder="Nombre" value={nombre} onChange={(e)=>setNombre(e.target.value)} required/>

              <input type="email" placeholder="Correo electrónico" value={correo} onChange={(e)=>setCorreo(e.target.value)} required/>

              <input type="password" placeholder="Contraseña" value={password} onChange={(e)=>setPassword(e.target.value)} minLength={6} required/>

              {error && <p className="form-error">{error}</p>}

              <button type="submit" className="registro-submit" disabled={enviando}>{enviando ? "Creando cuenta..." : "Registrarme"}</button>

            </form>

            <p className="registro-login">¿Ya tienes una cuenta? <Link to="/login">Inicia sesión</Link></p>

          </section>

        </div>

      </section>

    </main>

  );

}

export default Registro;