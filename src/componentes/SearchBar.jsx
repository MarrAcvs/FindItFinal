function SearchBar({ texto, setTexto, categoria, setCategoria, zona, setZona, buscar }) {
  return (
    <form className="search-bar" onSubmit={(e) => { e.preventDefault(); buscar(); }}>
      <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Ej. Mochilas..." />
      <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
        <option value="">Todas las categorías</option>
        {["Mochilas","Tecnología","Ropa","Accesorios","Otros"].map((c) => <option key={c}>{c}</option>)}
      </select>
      <select value={zona} onChange={(e) => setZona(e.target.value)}>
        <option value="">Todas las zonas</option>
        {["Biblioteca","Cafetería","Salones","Patio","Deportes","Otro"].map((z) => <option key={z}>{z}</option>)}
      </select>
      <button className="btn btn-principal" type="submit">Buscar</button>
    </form>
  );
}

export default SearchBar;

