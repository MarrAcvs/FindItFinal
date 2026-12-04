import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { obtenerSesion, obtenerMisObjetos, actualizarObjeto, eliminarObjeto } from "../servicios/almacenamiento";
import ItemCard from "../componentes/ItemCard";
import Modal from "../componentes/Modal";


function Perfil() {
  const sesion=obtenerSesion();
  const [objetos,setObjetos]=useState([]);
  const [pestana,setPestana]=useState("activo");
  const [editar,setEditar]=useState(null);
  const [confirmar,setConfirmar]=useState(null);

  function cargar(){if(sesion) obtenerMisObjetos().then(setObjetos).catch(()=>{});}

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(()=>{cargar();},[]);

  const lista=objetos.filter(o=>pestana==="activo"?o.estado==="activo":o.estado==="encontrado");



  function guardarEdicion(e){
    e.preventDefault();
    actualizarObjeto(editar.id,{nombre:editar.nombre,descripcion:editar.descripcion,categoria:editar.categoria,zona:editar.zona}).then(()=>{setEditar(null);cargar();},(err)=>alert(err.message));
  }

  function marcarEncontrado(id){actualizarObjeto(id,{estado:"encontrado"}).then(cargar,(err)=>alert(err.message));}
  function borrar(){eliminarObjeto(confirmar).then(()=>{setConfirmar(null);cargar();},(err)=>alert(err.message));}

  if(!sesion) return (
  <main className="pagina">
    <h1>Inicia sesión para ver tu perfil</h1>
    <Link to="/login">Ir a iniciar sesión</Link></main>);

  return <main className="perfil-layout">
    <aside className="perfil-sidebar"><div className="perfil-identidad"><div className="avatar">●</div><h2>{sesion.nombre}</h2><p>{sesion.correo}</p></div>
      <Link className="perfil-link active" to="/perfil">♙ Mi perfil</Link><Link className="perfil-link" to="/configuracion">⚙ Configuración</Link>

    </aside>


    <section className="perfil-contenido">
      <div className="titulo-fila"><div>
        <h1>Mis publicaciones</h1>
        <p>Aquí puedes ver y administrar los objetos que has publicado.</p>
        </div>
        <Link className="btn btn-principal" to="/publicar">+ Publicar objeto</Link></div>


      <div className="pestanas">
        <button className={pestana==="activo"?"seleccionada":""} onClick={()=>setPestana("activo")}>Publicaciones activas ({objetos.filter(o=>o.estado==="activo").length})</button>
        <button className={pestana==="encontrado"?"seleccionada":""} onClick={()=>setPestana("encontrado")}>Historial ({objetos.filter(o=>o.estado==="encontrado").length})</button></div>

      <div className="grid-objetos">{lista.map(o=><ItemCard key={o.id} objeto={o} acciones={o.estado==="activo"} onEditar={()=>setEditar({...o})} onEliminar={()=>setConfirmar(o.id)} onEncontrado={()=>marcarEncontrado(o.id)}/>)}</div>
      {!lista.length && <p className="vacio">No hay publicaciones en esta sección.</p>}
    </section>

    {editar && <Modal titulo="Editar publicación" cerrar={()=>setEditar(null)}><form className="form-publicar" onSubmit={guardarEdicion}>
      <label>Nombre<input value={editar.nombre} onChange={e=>setEditar({...editar,nombre:e.target.value})}/></label>
      <label>Descripción<textarea value={editar.descripcion} onChange={e=>setEditar({...editar,descripcion:e.target.value})}/></label>
      <label>Categoría<input value={editar.categoria} onChange={e=>setEditar({...editar,categoria:e.target.value})}/></label>
      <label>Zona<input value={editar.zona} onChange={e=>setEditar({...editar,zona:e.target.value})}/></label>
      <button className="btn btn-principal">Guardar cambios</button>
    </form></Modal>}

    {confirmar && <Modal titulo="Eliminar publicación" cerrar={()=>setConfirmar(null)}><p>¿Estás seguro de eliminar esta publicación?</p><div className="acciones-modal"><button className="btn btn-secundario" onClick={()=>setConfirmar(null)}>Cancelar</button><button className="btn btn-rojo" onClick={borrar}>Eliminar</button></div></Modal>}

  </main>;


}


export default Perfil;

