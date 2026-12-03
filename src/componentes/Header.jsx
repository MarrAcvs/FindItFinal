import { Link, NavLink, useNavigate } from "react-router-dom";
import { MapPin, UserCircle } from "lucide-react";
import { cerrarSesion, obtenerSesion } from "../servicios/almacenamiento";
import "./Header.css";

 
function Header() {
  const sesion = obtenerSesion();
  const navigate = useNavigate();
  function salir() {
    cerrarSesion();
    navigate("/login");
  }

 

  return (
    <header className="site-header">
      <Link to="/inicio" className="marca"><MapPin size={42} fill="currentColor" /> <span>FindIt</span></Link>
      <nav className="nav-principal">
        <NavLink to="/inicio">Inicio</NavLink>
        <NavLink to="/publicar">Publicar</NavLink>
        <NavLink to="/buscar">Buscar</NavLink>
      </nav>

      <div className="header-usuario">
        {sesion ? (
          <>
            <Link to="/perfil" aria-label="Mi perfil"><UserCircle size={34} /></Link>
            <button onClick={salir}>Salir</button>
          </>

        ) : <Link to="/login"><UserCircle size={34} /></Link>}
      </div>
    </header>
  );

}

export default Header;