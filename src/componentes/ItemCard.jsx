import { Pencil, Trash2, CheckCircle2 } from "lucide-react";


function ItemCard({ objeto, acciones = false, onEditar, onEliminar, onEncontrado, onClick }) {
  return (
    <article className="item-card">
      <button className="item-imagen-boton" onClick={onClick} type="button">
        <img src={objeto.foto || "/Img/objeto-placeholder.png"} alt={objeto.nombre}
          onError={(e) => { e.currentTarget.src = "https://placehold.co/300x240/c5daf7/09264d?text=FindIt"; }} />
      </button>
      <div className="item-info">
        <h3>{objeto.nombre}</h3>
        <p>{objeto.categoria}</p>
        <p>{objeto.zona}</p>
        <small>{objeto.fecha}</small>
        <span className={`estado estado-${objeto.estado}`}>{objeto.estado === "encontrado" ? "Encontrado" : "Activa"}</span>
        {acciones && <div className="item-acciones">
          <button onClick={onEditar} aria-label="Editar"><Pencil size={18}/></button>
          <button onClick={onEliminar} aria-label="Eliminar"><Trash2 size={18}/></button>
          {objeto.estado === "activo" && <button onClick={onEncontrado} aria-label="Marcar encontrado"><CheckCircle2 size={18}/></button>}
        </div>}
      </div>
    </article>
  );
}

export default ItemCard;