import { useEffect, useState } from "react";
import { obtenerObjetos } from "../servicios/almacenamiento";
import SearchBar from "../componentes/SearchBar";
import ItemCard from "../componentes/ItemCard";


 


function Buscar() {
  const [texto,setTexto]=useState(""); const [categoria,setCategoria]=useState(""); const [zona,setZona]=useState("");

  const [filtro,setFiltro]=useState({texto:"",categoria:"",zona:""});

  const [objetos,setObjetos]=useState([]);
  useEffect(()=>{obtenerObjetos().then(setObjetos).catch(()=>{});},[]);

  const resultados=objetos.filter(o=>

    o.nombre.toLowerCase().includes(filtro.texto.toLowerCase()) &&

    (!filtro.categoria || o.categoria===filtro.categoria) &&

    (!filtro.zona || o.zona===filtro.zona)


  );


  function buscar(){setFiltro({texto,categoria,zona});}

  return <main className="pagina">


    <section className="busqueda-cabecera"><h1>⌕ Buscar objeto</h1><p>Escribe el nombre del objeto que estás buscando o selecciona una categoría y zona para ver los resultados.</p>
      <SearchBar {...{texto,setTexto,categoria,setCategoria,zona,setZona,buscar}}/>

    </section>

    <div className="titulo-fila"><h2>Resultados</h2><span>{resultados.length} objetos</span></div>

    {resultados.length ? <div className="grid-objetos">{resultados.map(o=><ItemCard key={o.id} objeto={o}/>)}</div> : <p className="vacio">No encontramos objetos con esos filtros.</p>}


  </main>;

}


export default Buscar;
