import { X } from "lucide-react";

import "./Modal.css";

 

function Modal({ children, cerrar, titulo }) {

  return (

    <div className="modal-fondo" onMouseDown={(e) => e.target === e.currentTarget && cerrar?.()}>
      <section className="modal-contenido" role="dialog" aria-modal="true" aria-label={titulo || "Ventana"}>
        <button className="modal-cerrar" onClick={cerrar} aria-label="Cerrar"><X /></button>
        {titulo && <h2>{titulo}</h2>}
        {children}

      </section>

    </div>
  );
}

export default Modal;