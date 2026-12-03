function Boton({ children, tipo = "button", variante = "principal", onClick, disabled = false }) {

  return (

    <button type={tipo} className={`btn btn-${variante}`} onClick={onClick} disabled={disabled}>

      {children}

    </button>

  );

}

export default Boton;