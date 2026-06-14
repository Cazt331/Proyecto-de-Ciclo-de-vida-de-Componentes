import { useState, useEffect, useMemo, useRef } from "react";
import "./App.css";
import Planeta from "./Planeta";

function App() {
  // --- ESTADOS DEL SIMULADOR ORIGINAL ---
  const [distancia, setDistancia] = useState(0);
  const [combustible, setCombustible] = useState(100);
  const [estadoNave, setEstadoNave] = useState("En órbita");

  // --- ESTADOS DE LA BITÁCORA (RETO) ---
  const [planetas, setPlanetas] = useState(() => {
    const guardados = localStorage.getItem("bitacora_planetas");
    return guardados ? JSON.parse(guardados) : [];
  });

  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [imagen, setImagen] = useState(""); // Guardará el string Base64
  const [editandoIndex, setEditandoIndex] = useState(null); // Saber si editamos o creamos

  const inputImagenRef = useRef(null);

  // --- EFECTOS SECUNDARIOS (useEffect) ---

  // 1. Simulación de vuelo original
  useEffect(() => {
    console.log("¡El panel de control está listo!");
    const intervalo = setInterval(() => {
      setCombustible((prev) => (prev <= 0 ? 0 : prev - 1));
      setDistancia((prev) => prev + 10);
    }, 1000);

    return () => {
      clearInterval(intervalo);
      console.log("El panel de control se ha apagado.");
    };
  }, []);

  // 2. Sincronización automática con localStorage
  useEffect(() => {
    localStorage.setItem("bitacora_planetas", JSON.stringify(planetas));
  }, [planetas]);

  // --- CÁLCULO CON useMemo ---
  const mensajeEstado = useMemo(() => {
    return `Navegación: ${estadoNave}`;
  }, [estadoNave]);

  // --- MANEJADORES DE EVENTOS ---

  // Convierte la imagen cargada a Base64 para que sobreviva al localStorage
  const manejarCambioImagen = (e) => {
    const archivo = e.target.files[0];
    if (archivo) {
      const lector = new FileReader();
      lector.onloadend = () => {
        setImagen(lector.result); // String Base64
      };
      lector.readAsDataURL(archivo);
    }
  };

  // Guardar (Crear o Editar) un planeta
  const guardarPlaneta = (e) => {
    e.preventDefault();
    if (!nombre.trim() || !descripcion.trim()) return;

    if (editandoIndex !== null) {
      // Modo Edición
      const planetasActualizados = [...planetas];
      planetasActualizados[editandoIndex] = { nombre, descripcion, imagen };
      setPlanetas(planetasActualizados);
      setEditandoIndex(null);
    } else {
      // Modo Creación
      const nuevoPlaneta = { nombre, descripcion, imagen };
      setPlanetas([...planetas, nuevoPlaneta]);
    }

    // Limpiar formulario
    limpiarFormulario();
  };

  // Al aterrizar, se genera un planeta rápido autocompletado en el formulario
  const manejarAterrizaje = () => {
    if (estadoNave !== "Aterrizando" && combustible > 0) {
      setEstadoNave("Aterrizando");
      setNombre(`Planeta PX-${distancia}`);
      setDescripcion(
        "Detectado mediante escaneo de corto alcance. Requiere análisis.",
      );
      setImagen("");
      if (inputImagenRef.current) inputImagenRef.current.value = "";
    }
  };

  const prepararEdicion = (index) => {
    const p = planetas[index];
    setNombre(p.nombre);
    setDescripcion(p.descripcion);
    setImagen(p.imagen);
    setEditandoIndex(index);
  };

  const eliminarPlaneta = (index) => {
    if (window.confirm("¿Seguro que deseas borrar este registro estelar?")) {
      const nuevosPlanetas = planetas.filter((_, i) => i !== index);
      setPlanetas(nuevosPlanetas);
      if (editandoIndex === index) limpiarFormulario();
    }
  };

  const limpiarFormulario = () => {
    setNombre("");
    setDescripcion("");
    setImagen("");
    setEditandoIndex(null);
    if (inputImagenRef.current) inputImagenRef.current.value = "";
  };

  // --- INTERFAZ DE USUARIO ---
  return (
    <div className="contenedor-espacial">
      <h1>🚀 Panel de Control Espacial</h1>

      {/* Telemetría de la Nave */}
      <div className="telemetria">
        <p>
          <strong>Distancia recorrida:</strong> {distancia} km
        </p>
        <p>
          <strong>Combustible restante:</strong> {combustible}%
        </p>
        <p>
          <strong>Estado actual:</strong> {mensajeEstado}
        </p>
      </div>

      <button
        onClick={manejarAterrizaje}
        disabled={combustible === 0}
        className="btn-aterrizar"
      >
        🛸 Aterrizar e Investigar
      </button>

      <hr />

      {/* Sección del Reto: Bitácora */}
      <h2>📝 Bitácora de Exploración</h2>

      <div className="seccion-bitacora">
        {/* Formulario */}
        <form onSubmit={guardarPlaneta} className="formulario-planeta">
          <h3>
            {editandoIndex !== null
              ? "🛸 Editar Registro"
              : "🛰️ Registrar Nuevo Planeta"}
          </h3>

          <input
            type="text"
            placeholder="Nombre del planeta"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
          />

          <textarea
            placeholder="Descripción del ecosistema..."
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            required
          />

          <label className="custom-file-upload">
            📷 {imagen ? "Imagen cargada ✔" : "Subir Foto del Planeta"}
            <input
              type="file"
              accept="image/*"
              onChange={manejarCambioImagen}
              ref={inputImagenRef}
              style={{ display: "none" }}
            />
          </label>

          <div className="fila-botones">
            <button type="submit" className="btn-guardar">
              {editandoIndex !== null ? "Actualizar" : "Guardar en Bitácora"}
            </button>
            {editandoIndex !== null && (
              <button
                type="button"
                onClick={limpiarFormulario}
                className="btn-cancelar"
              >
                Cancelar
              </button>
            )}
          </div>
        </form>

        {/* Lista de Planetas */}
        <div className="lista-planetas">
          <h3>🪐 Planetas Registrados en la Base de Datos</h3>
          {planetas.length === 0 ? (
            <p style={{ color: "var(--text)", fontStyle: "italic" }}>
              Ningún planeta registrado en el almacenamiento local. ¡Aterriza o
              añade uno!
            </p>
          ) : (
            <div className="grid-planetas">
              {planetas.map((planeta, index) => (
                <div key={index} className="tarjeta-planeta">
                  <Planeta nombre={planeta.nombre} />
                  <p className="desc">{planeta.descripcion}</p>

                  {planeta.imagen && (
                    <img
                      src={planeta.imagen}
                      alt={planeta.nombre}
                      className="img-planeta"
                    />
                  )}

                  <div className="acciones-tarjeta">
                    <button
                      onClick={() => prepararEdicion(index)}
                      className="btn-editar"
                    >
                      ✏️ Editar
                    </button>
                    <button
                      onClick={() => eliminarPlaneta(index)}
                      className="btn-eliminar"
                    >
                      🗑️ Borrar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
