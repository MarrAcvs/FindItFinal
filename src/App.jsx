
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";

import Header from "./componentes/Header";
import Footer from "./componentes/Footer";

import Login from "./paginas/Login";
import Registro from "./paginas/Registro";
import Inicio from "./paginas/Inicio";
import Publicar from "./paginas/Publicar";
import Buscar from "./paginas/Buscar";
import Perfil from "./paginas/Perfil";
import Configuracion from "./paginas/Configuracion";
import Admin from "./paginas/Admin";
import AdminLogin from "./paginas/AdminLogin";

import "./App.css";

function PaginaConMenu() {
  return (
    <>
      <Header />
      <Outlet />
      <Footer />
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />

        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/admin" element={<Admin />} />

        <Route element={<PaginaConMenu />}>
          <Route path="/" element={<Navigate to="/inicio" replace />} />
          <Route path="/inicio" element={<Inicio />} />
          <Route path="/publicar" element={<Publicar />} />
          <Route path="/buscar" element={<Buscar />} />
          <Route path="/perfil" element={<Perfil />} />
          <Route path="/configuracion" element={<Configuracion />} />
        </Route>

        <Route path="*" element={<Navigate to="/inicio" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
