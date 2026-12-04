import { useState } from "react";

import { useNavigate } from "react-router-dom";

import { obtenerSesion, guardarObjeto } from "../servicios/almacenamiento";

 

function Publicar() {

  const navigate = useNavigate();

  const sesion = obtenerSesion();

  const [nombre,setNombre]=useState(""); const [descripcion,setDescripcion]=useState("");

  const [categoria,setCategoria]=useState(""); const [zona,setZona]=useState("");

  const [fecha,setFecha]=useState(new Date().toISOString().slice(0,10));

  const [foto,setFoto]=useState(""); const [error,setError]=useState("");

 

  function cargarFoto(e) {

    const archivo=e.target.files?.[0];

    if(!archivo) return;

    if(archivo.size>2*1024*1024){setError("La imagen debe pesar menos de 2 MB.");return;}

    const lector=new FileReader();

    lector.onload=()=>setFoto(lector.result);

    lector.readAsDataURL(archivo);

  }

 

  function enviar(e){

    e.preventDefault();

    if(!sesion){navigate("/login");return;}

    guardarObjeto({id:crypto.randomUUID(),nombre,descripcion,categoria,zona,fecha,foto,estado:"activo",usuarioId:sesion.id,correoUsuario:sesion.correo});

    navigate("/perfil");

  }

 

  return <main className="pagina">

    <h1>Publicar objeto</h1>

    <div className="form-layout">

      <form className="form-publicar" onSubmit={enviar}>

        <label>Nombre del objeto<input value={nombre} onChange={e=>setNombre(e.target.value)} required maxLength={60}/></label>

        <label>Descripción<textarea value={descripcion} onChange={e=>setDescripcion(e.target.value)} placeholder="Agrega detalles como color, tamaño, modelo, etc." required rows={4}/></label>

        <label>Categoría<select value={categoria} onChange={e=>setCategoria(e.target.value)} required><option value="">Selecciona una categoría</option>{["Mochilas","Tecnología","Ropa","Accesorios","Otros"].map(c=><option key={c}>{c}</option>)}</select></label>

        <label>Zona<select value={zona} onChange={e=>setZona(e.target.value)} required><option value="">Selecciona una zona</option>{["Biblioteca","Cafetería","Salones","Patio","Deportes","Otro"].map(z=><option key={z}>{z}</option>)}</select></label>

        <label>Fecha<input type="date" value={fecha} onChange={e=>setFecha(e.target.value)} required/></label>

        <label>Foto del objeto<input type="file" accept="image/*" onChange={cargarFoto}/></label>

        {foto && <img className="preview-foto" src={foto} alt="Vista previa del objeto"/>}

        {error && <p className="form-error">{error}</p>}

        <button className="btn btn-principal" type="submit">Publicar objeto</button>

      </form>

      <aside className="aviso"><h2>Importante 🛡️</h2><ul><li>No compartas información personal sensible.</li><li>Se lo más específico posible.</li><li>La interacción debe ser directa y segura entre estudiantes.</li></ul></aside>

    </div>

  </main>;

}

export default Publicar;