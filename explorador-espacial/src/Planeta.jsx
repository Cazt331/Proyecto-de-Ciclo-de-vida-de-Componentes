import { useEffect } from "react";

function Planeta({ nombre }) {
  useEffect(() => {
    // Se ejecuta cuando el componente se añade al DOM
    console.log(`¡El planeta ${nombre} ha aparecido!`);

    // Función de limpieza (cleanup): se ejecuta cuando el componente se destruye
    return () => {
      console.log(`¡El planeta ${nombre} ha desaparecido!`);
    };
  }, [nombre]); // Si por alguna razón el nombre cambia, reacciona adecuadamente

  return (
    <div
      style={{
        background: "#333",
        color: "#fff",
        padding: "8px",
        margin: "5px 0",
        borderRadius: "4px",
        display: "inline-block",
        marginRight: "10px",
      }}
    >
      🪐 {nombre}
    </div>
  );
}

export default Planeta;
