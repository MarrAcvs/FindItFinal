import { Link } from "react-router-dom";

import { useEffect, useState } from "react";

import ItemCard from "../componentes/ItemCard";

import { obtenerObjetos } from "../servicios/almacenamiento";

 

function Inicio() {

  const [objetos, setObjetos] = useState([]);

  useEffect(() => { setObjetos(obtenerObjetos().filter((o) => o.estado === "activo").slice(0, 8)); }, []);

 

  return (

    <main className="pagina">
      <section className="hero-inicio">
        <h1>Tu objeto perdido<br/>puede estar más<br/>cerca de lo que<br/>piensas</h1>
        <img src="/Img/hero-findit.png" alt="Mochila con ubicación" onError={(e)=>{e.currentTarget.style.display="none";}}/>

      </section>

      <div className="titulo-fila"><h2>Objetos perdidos</h2><Link to="/buscar">Ver todos</Link></div>
      {objetos.length ? <div className="grid-objetos">{objetos.map(o=><ItemCard key={o.id} objeto={o}/>)}</div> :
        <p className="vacio">Todavía no hay publicaciones. ¡Sé la primera persona en publicar un objeto!</p>}

    </main>

  );

}

export default Inicio;

