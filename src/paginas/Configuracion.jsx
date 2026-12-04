import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { obtenerSesion, actualizarPerfil } from "../servicios/almacenamiento";

function Configuracion() {
  const sesion=obtenerSesion(); const navigate=useNavigate();

  const [nombre,setNombre]=useState(sesion?.nombre||""); const [mensaje,setMensaje]=useState("");

  if(!sesion) return <main className="pagina"><p>Inicia sesión para modificar tu perfil.</p><Link to="/login">Iniciar sesión</Link></main>;

  function guardar(e){e.preventDefault();actualizarPerfil({nombre}).then(()=>setMensaje("Tus datos se actualizaron."),(err)=>setMensaje(err.message));}

  return <main className="pagina configuracion"><h1>Configuración del perfil</h1><p>Aquí puedes ver y modificar tus datos personales.</p>
   
    <form className="form-publicar" onSubmit={guardar}><h2>Imagen de perfil</h2><div className="avatar avatar-grande">●</div>
      <label>Nombre<input value={nombre} onChange={e=>setNombre(e.target.value)} required/></label>
      <label>Correo<input value={sesion.correo} disabled/></label>
      {mensaje&&<p className="form-success">{mensaje}</p>}<button className="btn btn-principal">Guardar cambios</button>
    
    </form></main>;
}
export default Configuracion;