"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Plus, AlertCircle, CheckCircle2, X, Briefcase, Trash2, Pencil, Save, HelpCircle, Search } from "lucide-react";

function LabelConAyuda({
  texto,
  ayuda,
  align = "left",
}: {
  texto: string;
  ayuda: string;
  align?: "left" | "right";
}) {
  return (
    <div className="flex items-center gap-1.5 mb-1">
      <label className="block text-sm font-semibold text-slate-800">{texto}</label>
      <div className="relative group inline-flex items-center">
        <HelpCircle
          size={15}
          className="text-slate-400 hover:text-blue-600 cursor-help transition-colors"
        />
        <div
          className={`pointer-events-none opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 absolute bottom-full mb-2 z-50 w-56 p-2.5 rounded-lg bg-slate-800 text-white text-xs font-normal leading-relaxed shadow-lg ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {ayuda}
        </div>
      </div>
    </div>
  );
}

export default function DatosMaestrosPage() {
  const [activeTab, setActiveTab] = useState("competencias");
  const [mensaje, setMensaje] = useState({ tipo: "", texto: "" });
  const [editandoId, setEditandoId] = useState<number | null>(null);

  // === ESTADOS PUESTOS ===
  const [puestos, setPuestos] = useState<any[]>([]);
  const [codigoPuesto, setCodigoPuesto] = useState("");
  const [nombrePuesto, setNombrePuesto] = useState("");
  const [descripcionPuesto, setDescripcionPuesto] = useState("");
  const [empresaPuesto, setEmpresaPuesto] = useState("");
  const [caracteristicasPuesto, setCaracteristicasPuesto] = useState<{ competenciaId: string; ponderacionRequerida: number | "" }[]>([]);

  // === ESTADOS COMPETENCIAS ===
  const [competencias, setCompetencias] = useState<any[]>([]);
  const [codigoComp, setCodigoComp] = useState("");
  const [nombreComp, setNombreComp] = useState("");
  const [descripcionComp, setDescripcionComp] = useState("");

  // === ESTADOS FACTORES ===
  const [factores, setFactores] = useState<any[]>([]);
  const [codigoFactor, setCodigoFactor] = useState("");
  const [nombreFactor, setNombreFactor] = useState("");
  const [descripcionFactor, setDescripcionFactor] = useState("");
  const [nroOrdenFactor, setNroOrdenFactor] = useState("");
  const [competenciaSeleccionada, setCompetenciaSeleccionada] = useState("");

  // === ESTADOS OPCIONES DE RESPUESTA ===
  const [opciones, setOpciones] = useState<any[]>([]);
  const [nombreOpcion, setNombreOpcion] = useState("");
  const [descripcionOpcion, setDescripcionOpcion] = useState("");
  const [itemsOpcion, setItemsOpcion] = useState<{ ordenVisualizacion: number | ""; descripcion: string }[]>([]);
  const [filtroNombreOpcion, setFiltroNombreOpcion] = useState("");

  // === ESTADOS PREGUNTAS ===
  const [preguntas, setPreguntas] = useState<any[]>([]);
  const [nombrePregunta, setNombrePregunta] = useState("");
  const [enunciadoPregunta, setEnunciadoPregunta] = useState("");
  const [descripcionPregunta, setDescripcionPregunta] = useState("");
  const [competenciaPregunta, setCompetenciaPregunta] = useState("");
  const [factorSeleccionado, setFactorSeleccionado] = useState("");
  const [opcionSeleccionada, setOpcionSeleccionada] = useState("");
  const [ponderaciones, setPonderaciones] = useState<{ itemOpcionId: number; ponderacion: number | ""; _descItem: string }[]>([]);
  const [filtroCompPregunta, setFiltroCompPregunta] = useState("");
  const [filtroFactorPregunta, setFiltroFactorPregunta] = useState("");
  const [filtroNombrePregunta, setFiltroNombrePregunta] = useState("");

  const tabs = [
    { id: "competencias", name: "1. Competencias" },
    { id: "factores", name: "2. Factores" },
    { id: "opciones", name: "3. Opciones de Respuesta" },
    { id: "preguntas", name: "4. Preguntas" },
    { id: "puestos", name: "5. Puestos" }
  ];

  const cargarData = async (endpoint: string, setter: any) => {
    try { const res = await api.get(endpoint); setter(res.data); } catch (err) { }
  };

  const limpiarFormularios = () => {
    setEditandoId(null);
    setCodigoPuesto(""); setNombrePuesto(""); setDescripcionPuesto(""); setEmpresaPuesto(""); setCaracteristicasPuesto([]);
    setCodigoComp(""); setNombreComp(""); setDescripcionComp("");
    setCodigoFactor(""); setNombreFactor(""); setDescripcionFactor(""); setNroOrdenFactor(""); setCompetenciaSeleccionada("");
    setNombreOpcion(""); setDescripcionOpcion(""); setItemsOpcion([]);
    setNombrePregunta(""); setEnunciadoPregunta(""); setDescripcionPregunta(""); setCompetenciaPregunta(""); setFactorSeleccionado(""); setOpcionSeleccionada(""); setPonderaciones([]);
  };

  useEffect(() => {
    limpiarFormularios();
    setFiltroNombreOpcion("");
    setFiltroCompPregunta(""); setFiltroFactorPregunta(""); setFiltroNombrePregunta("");
    if (activeTab === "puestos") { cargarData("/puestos", setPuestos); cargarData("/competencias", setCompetencias); }
    if (activeTab === "competencias") cargarData("/competencias", setCompetencias);
    if (activeTab === "factores") { cargarData("/factores", setFactores); cargarData("/competencias", setCompetencias); }
    if (activeTab === "opciones") cargarData("/opciones-respuesta", setOpciones);
    if (activeTab === "preguntas") {
      cargarData("/preguntas", setPreguntas);
      cargarData("/competencias", setCompetencias);
      cargarData("/factores", setFactores);
      cargarData("/opciones-respuesta", setOpciones);
    }
  }, [activeTab]);

  const mostrarMensaje = (tipo: string, texto: string) => {
    setMensaje({ tipo, texto });
    setTimeout(() => setMensaje({ tipo: "", texto: "" }), 4000);
  };

  const getHeaders = () => {
    const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");
    return { headers: { "X-Usuario": usuario.username } };
  };

  // --- BUSCADORES CU 24 Y CU 20 ---
  const handleBuscarOpciones = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const params: any = {};
      if (filtroNombreOpcion.trim()) params.nombre = filtroNombreOpcion.trim();
      const res = await api.get("/opciones-respuesta", { params });
      setOpciones(res.data);
    } catch (error: any) {
      mostrarMensaje("error", "Error al buscar opciones de respuesta");
    }
  };

  const handleLimpiarBusquedaOpciones = () => {
    setFiltroNombreOpcion("");
    cargarData("/opciones-respuesta", setOpciones);
  };

  const handleBuscarPreguntas = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const params: any = {};
      if (filtroCompPregunta.trim()) params.competencia = filtroCompPregunta.trim();
      if (filtroFactorPregunta.trim()) params.factor = filtroFactorPregunta.trim();
      if (filtroNombrePregunta.trim()) params.nombre = filtroNombrePregunta.trim();
      const res = await api.get("/preguntas", { params });
      setPreguntas(res.data);
    } catch (error: any) {
      mostrarMensaje("error", "Error al buscar preguntas");
    }
  };

  const handleLimpiarBusquedaPreguntas = () => {
    setFiltroCompPregunta("");
    setFiltroFactorPregunta("");
    setFiltroNombrePregunta("");
    cargarData("/preguntas", setPreguntas);
  };

  // --- HANDLER ELIMINAR ---
  const handleEliminar = async (endpoint: string, id: number, setter: any, nombre: string) => {
    if (!window.confirm(`¿Seguro que querés dar de baja "${nombre}"?`)) return;
    try {
      await api.delete(`${endpoint}/${id}`, getHeaders());
      mostrarMensaje("exito", `"${nombre}" dado de baja correctamente`);
      if (editandoId === id) limpiarFormularios();
      cargarData(endpoint, setter);
    } catch (error: any) {
      mostrarMensaje(
        "error",
        error.response?.data?.message || error.message || "No se pudo eliminar el registro (puede estar en uso)."
      );
    }
  };

  // --- HANDLERS CARGAR PARA EDITAR ---
  const iniciarEdicionPuesto = (p: any) => {
    setEditandoId(p.id);
    setCodigoPuesto(p.codigo || "");
    setNombrePuesto(p.nombre || "");
    setDescripcionPuesto(p.descripcion || "");
    setEmpresaPuesto(p.empresa || "");
    setCaracteristicasPuesto(
      (p.caracteristicas || []).map((c: any) => ({
        competenciaId: String(c.competencia?.id ?? c.competenciaId ?? ""),
        ponderacionRequerida: c.ponderacionRequerida ?? ""
      }))
    );
  };

  const iniciarEdicionCompetencia = (c: any) => {
    setEditandoId(c.id);
    setCodigoComp(c.codigo || "");
    setNombreComp(c.nombre || "");
    setDescripcionComp(c.descripcion || "");
  };

  const iniciarEdicionFactor = (f: any) => {
    setEditandoId(f.id);
    setCodigoFactor(f.codigo || "");
    setNombreFactor(f.nombre || "");
    setDescripcionFactor(f.descripcion || "");
    setNroOrdenFactor(String(f.nroOrden ?? ""));
    setCompetenciaSeleccionada(String(f.competencia?.id ?? f.competenciaId ?? ""));
  };

  const iniciarEdicionOpcion = (o: any) => {
    setEditandoId(o.id);
    setNombreOpcion(o.nombre || "");
    setDescripcionOpcion(o.descripcion || "");
    setItemsOpcion(
      (o.items || []).map((i: any) => ({
        ordenVisualizacion: i.ordenVisualizacion ?? "",
        descripcion: i.descripcion || ""
      }))
    );
  };

  const iniciarEdicionPregunta = (p: any) => {
    setEditandoId(p.id);
    setNombrePregunta(p.nombre || "");
    setEnunciadoPregunta(p.enunciado || "");
    setDescripcionPregunta(p.descripcion || "");

    const facId = String(p.factor?.id ?? p.factorId ?? "");
    const compId = String(
      p.factor?.competencia?.id ??
      factores.find((f) => String(f.id) === facId)?.competencia?.id ??
      ""
    );
    setCompetenciaPregunta(compId);
    setFactorSeleccionado(facId);

    const opcId = String(p.opcionRespuesta?.id ?? p.opcionRespuestaId ?? "");
    setOpcionSeleccionada(opcId);

    const opcionCompleta = opciones.find((o) => String(o.id) === opcId);
    if (p.ponderaciones && p.ponderaciones.length > 0) {
      setPonderaciones(
        p.ponderaciones.map((pond: any) => {
          const itemId = pond.itemOpcion?.id ?? pond.itemOpcionId;
          const desc =
            pond.itemOpcion?.descripcion ||
            opcionCompleta?.items?.find((it: any) => it.id === itemId)?.descripcion ||
            `Ítem #${itemId}`;
          return {
            itemOpcionId: itemId,
            ponderacion: pond.ponderacion ?? "",
            _descItem: desc
          };
        })
      );
    } else if (opcionCompleta?.items) {
      setPonderaciones(
        opcionCompleta.items.map((item: any) => ({
          itemOpcionId: item.id,
          ponderacion: "",
          _descItem: item.descripcion
        }))
      );
    } else {
      setPonderaciones([]);
    }
  };

  // --- HANDLERS GUARDAR / ACTUALIZAR ---
  const handleGuardarPuesto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (caracteristicasPuesto.length === 0) {
      return mostrarMensaje("error", "El puesto debe tener al menos una competencia asociada");
    }
    const payload = {
      codigo: codigoPuesto,
      nombre: nombrePuesto,
      descripcion: descripcionPuesto,
      empresa: empresaPuesto,
      caracteristicas: caracteristicasPuesto.map(c => ({
        competenciaId: Number(c.competenciaId),
        ponderacionRequerida: Number(c.ponderacionRequerida)
      }))
    };
    try {
      if (editandoId) {
        await api.put(`/puestos/${editandoId}`, payload, getHeaders());
        mostrarMensaje("exito", "Puesto actualizado correctamente");
      } else {
        await api.post("/puestos", payload, getHeaders());
        mostrarMensaje("exito", "Puesto creado correctamente");
      }
      limpiarFormularios();
      cargarData("/puestos", setPuestos);
    } catch (error: any) {
      mostrarMensaje("error", error.response?.data?.message || error.message || "Error al guardar puesto");
    }
  };

  const handleGuardarCompetencia = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { codigo: codigoComp, nombre: nombreComp, descripcion: descripcionComp };
    try {
      if (editandoId) {
        await api.put(`/competencias/${editandoId}`, payload, getHeaders());
        mostrarMensaje("exito", "Competencia actualizada");
      } else {
        await api.post("/competencias", payload, getHeaders());
        mostrarMensaje("exito", "Competencia creada");
      }
      limpiarFormularios();
      cargarData("/competencias", setCompetencias);
    } catch (error: any) {
      mostrarMensaje("error", error.response?.data?.message || error.message);
    }
  };

  const handleGuardarFactor = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      codigo: codigoFactor,
      nombre: nombreFactor,
      descripcion: descripcionFactor,
      nroOrden: Number(nroOrdenFactor),
      competenciaId: Number(competenciaSeleccionada)
    };
    try {
      if (editandoId) {
        await api.put(`/factores/${editandoId}`, payload, getHeaders());
        mostrarMensaje("exito", "Factor actualizado");
      } else {
        await api.post("/factores", payload, getHeaders());
        mostrarMensaje("exito", "Factor creado");
      }
      limpiarFormularios();
      cargarData("/factores", setFactores);
    } catch (error: any) {
      mostrarMensaje("error", error.response?.data?.message || error.message);
    }
  };

  const handleGuardarOpcion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (itemsOpcion.length === 0) return mostrarMensaje("error", "Debes agregar al menos un ítem");
    const payload = {
      nombre: nombreOpcion,
      descripcion: descripcionOpcion,
      items: itemsOpcion.map(i => ({ ordenVisualizacion: Number(i.ordenVisualizacion), descripcion: i.descripcion }))
    };
    try {
      if (editandoId) {
        await api.put(`/opciones-respuesta/${editandoId}`, payload, getHeaders());
        mostrarMensaje("exito", "Opción actualizada");
      } else {
        await api.post("/opciones-respuesta", payload, getHeaders());
        mostrarMensaje("exito", "Opción creada");
      }
      limpiarFormularios();
      cargarData("/opciones-respuesta", setOpciones);
    } catch (error: any) {
      mostrarMensaje("error", error.response?.data?.message || error.message);
    }
  };

  const sumaPonderaciones = ponderaciones.reduce((acc, p) => acc + (Number(p.ponderacion) || 0), 0);

  const handleGuardarPregunta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (ponderaciones.some((p) => Number(p.ponderacion) < 0)) {
      return mostrarMensaje("error", "Las ponderaciones deben ser 0 o positivas");
    }
    if (Math.abs(sumaPonderaciones - 10) > 0.001) {
      return mostrarMensaje("error", `Las ponderaciones deben sumar exactamente 10 puntos (actual: ${sumaPonderaciones})`);
    }
    const payload = {
      nombre: nombrePregunta,
      enunciado: enunciadoPregunta,
      descripcion: descripcionPregunta,
      factorId: Number(factorSeleccionado),
      opcionRespuestaId: Number(opcionSeleccionada),
      ponderaciones: ponderaciones.map(p => ({ itemOpcionId: p.itemOpcionId, ponderacion: Number(p.ponderacion) }))
    };
    try {
      if (editandoId) {
        await api.put(`/preguntas/${editandoId}`, payload, getHeaders());
        mostrarMensaje("exito", "Pregunta actualizada");
      } else {
        await api.post("/preguntas", payload, getHeaders());
        mostrarMensaje("exito", "Pregunta creada");
      }
      limpiarFormularios();
      cargarData("/preguntas", setPreguntas);
    } catch (error: any) {
      mostrarMensaje("error", error.response?.data?.message || error.message);
    }
  };

  const handleOpcionSeleccionadaParaPregunta = (opcionId: string) => {
    setOpcionSeleccionada(opcionId);
    const opcionCompleta = opciones.find(o => o.id === Number(opcionId));
    if (opcionCompleta && opcionCompleta.items) {
      const ordenados = [...opcionCompleta.items].sort((a, b) => a.ordenVisualizacion - b.ordenVisualizacion);
      setPonderaciones(ordenados.map((item: any) => ({ itemOpcionId: item.id, ponderacion: "", _descItem: item.descripcion })));
    } else { setPonderaciones([]); }
  };

  const factoresFiltradosPorCompetencia = competenciaPregunta
    ? factores.filter((f) => String(f.competencia?.id ?? f.competenciaId) === competenciaPregunta)
    : [];

  // --- CLASES REUTILIZABLES ---
  const inputClass = "w-full px-3 py-2 border border-slate-300 text-slate-900 bg-white rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed";
  const thClass = "px-4 py-3 font-semibold text-left border-r border-blue-800 last:border-0";
  const tdClass = "px-4 py-3 text-slate-800 border-b border-slate-200";
  const btnEditClass = "p-2 text-blue-700 hover:bg-blue-100 rounded-lg transition-colors inline-flex items-center justify-center";
  const btnDeleteClass = "p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors inline-flex items-center justify-center";

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200">

      {/* NAVEGACION */}
      <div className="flex border-b border-slate-200 bg-slate-50 overflow-x-auto rounded-t-xl">
        {tabs.map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-4 text-sm font-bold whitespace-nowrap transition-colors ${
              activeTab === tab.id ? "bg-white text-blue-700 border-t-4 border-t-blue-700 border-x border-x-slate-200 -mb-px" : "text-slate-600 hover:text-blue-600 hover:bg-slate-100"
            }`}>
            {tab.name}
          </button>
        ))}
      </div>

      {/* MENSAJES */}
      {mensaje.texto && (
        <div className={`m-6 p-4 rounded-lg flex items-center gap-2 text-sm font-bold ${mensaje.tipo === "error" ? "bg-red-100 text-red-700 border border-red-200" : "bg-emerald-100 text-emerald-800 border border-emerald-200"}`}>
          {mensaje.tipo === "error" ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
          {mensaje.texto}
        </div>
      )}

      <div className="p-6">

        {/* ==================== 1. COMPETENCIAS ==================== */}
        {activeTab === "competencias" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 bg-slate-50 p-6 rounded-xl border border-slate-200 h-fit shadow-sm">
              <h3 className="text-xl font-bold text-blue-900 mb-5">{editandoId ? "Editar Competencia" : "Nueva Competencia"}</h3>
              <form onSubmit={handleGuardarCompetencia} className="space-y-4">
                <div>
                  <LabelConAyuda texto="Código" ayuda="Identificador corto y único para esta habilidad (ej: COMP-01 o LIDER)." />
                  <input type="text" required disabled={!!editandoId} value={codigoComp} onChange={(e)=>setCodigoComp(e.target.value)} className={inputClass} placeholder="Ej: COMP-01" />
                </div>
                <div>
                  <LabelConAyuda texto="Nombre" ayuda="Habilidad general que querés evaluar en los candidatos (ej: Trabajo en Equipo, Liderazgo)." />
                  <input type="text" required value={nombreComp} onChange={(e)=>setNombreComp(e.target.value)} className={inputClass} placeholder="Ej: Trabajo en Equipo" />
                </div>
                <div>
                  <LabelConAyuda texto="Descripción" ayuda="Explicación breve de qué mide esta competencia en el día a día laboral." />
                  <textarea required value={descripcionComp} onChange={(e)=>setDescripcionComp(e.target.value)} className={inputClass} rows={3} placeholder="Ej: Capacidad de colaborar con otros..."/>
                </div>
                <div className="flex gap-2 mt-2">
                  <button type="submit" className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-800 transition-colors shadow-md">
                    {editandoId ? <><Save size={18}/> Actualizar</> : <><Plus size={18}/> Guardar</>}
                  </button>
                  {editandoId && (
                    <button type="button" onClick={limpiarFormularios} className="px-4 py-3 bg-slate-200 text-slate-700 font-bold rounded-lg hover:bg-slate-300 transition-colors">
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </div>
            <div className="lg:col-span-2">
              <div className="overflow-x-auto border border-blue-900 rounded-lg shadow-sm">
                <table className="w-full text-sm">
                  <thead className="bg-blue-900 text-white">
                    <tr>
                      <th className={thClass}>Cód</th>
                      <th className={thClass}>Nombre</th>
                      <th className={thClass}>Descripción</th>
                      <th className={`${thClass} text-center w-28`}>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {competencias.map(c => (
                      <tr key={c.id} className={`hover:bg-blue-50 transition-colors ${editandoId === c.id ? "bg-blue-50" : ""}`}>
                        <td className={tdClass}>{c.codigo}</td>
                        <td className={`${tdClass} font-bold`}>{c.nombre}</td>
                        <td className={`${tdClass} truncate max-w-xs`}>{c.descripcion}</td>
                        <td className={`${tdClass} text-center`}>
                          <div className="flex items-center justify-center gap-1">
                            <button onClick={() => iniciarEdicionCompetencia(c)} className={btnEditClass} title="Editar"><Pencil size={16} /></button>
                            <button onClick={() => handleEliminar("/competencias", c.id, setCompetencias, c.nombre)} className={btnDeleteClass} title="Dar de baja"><Trash2 size={16} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 2. FACTORES ==================== */}
        {activeTab === "factores" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 bg-slate-50 p-6 rounded-xl border border-slate-200 h-fit shadow-sm">
              <h3 className="text-xl font-bold text-blue-900 mb-5">{editandoId ? "Editar Factor" : "Nuevo Factor"}</h3>
              <form onSubmit={handleGuardarFactor} className="space-y-4">
                <div>
                  <LabelConAyuda texto="Competencia" ayuda="Elegí a qué competencia (del paso 1) pertenece este sub-tema." />
                  <select required value={competenciaSeleccionada} onChange={(e)=>setCompetenciaSeleccionada(e.target.value)} className={inputClass}><option value="" disabled>Seleccionar...</option>{competencias.map(c=><option key={c.id} value={c.id}>{c.nombre}</option>)}</select>
                </div>
                <div className="flex gap-4">
                  <div className="w-1/2">
                    <LabelConAyuda texto="Código" ayuda="Código corto y único para este factor (ej: FAC-01)." />
                    <input type="text" required disabled={!!editandoId} value={codigoFactor} onChange={(e)=>setCodigoFactor(e.target.value)} className={inputClass} placeholder="Ej: FAC-01" />
                  </div>
                  <div className="w-1/2">
                    <LabelConAyuda texto="Nro. Orden" ayuda="Posición en que se evalúa este factor dentro de la competencia (1, 2, 3...)." align="right" />
                    <input type="number" required value={nroOrdenFactor} onChange={(e)=>setNroOrdenFactor(e.target.value)} className={inputClass} placeholder="Ej: 1" />
                  </div>
                </div>
                <div>
                  <LabelConAyuda texto="Nombre" ayuda="Sub-tema específico dentro de la competencia (ej: Comunicación, Empatía)." />
                  <input type="text" required value={nombreFactor} onChange={(e)=>setNombreFactor(e.target.value)} className={inputClass} placeholder="Ej: Comunicación" />
                </div>
                <div>
                  <LabelConAyuda texto="Descripción" ayuda="Detalle breve de qué aspecto puntual evalúa este factor." />
                  <textarea required value={descripcionFactor} onChange={(e)=>setDescripcionFactor(e.target.value)} className={inputClass} rows={3}/>
                </div>
                <div className="flex gap-2 mt-2">
                  <button type="submit" className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 text-white font-bold py-3 rounded-lg hover:bg-emerald-800 transition-colors shadow-md">
                    {editandoId ? <><Save size={18}/> Actualizar</> : <><Plus size={18}/> Guardar Factor</>}
                  </button>
                  {editandoId && (
                    <button type="button" onClick={limpiarFormularios} className="px-4 py-3 bg-slate-200 text-slate-700 font-bold rounded-lg hover:bg-slate-300 transition-colors">
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </div>
            <div className="lg:col-span-2">
              <div className="overflow-x-auto border border-blue-900 rounded-lg shadow-sm">
                <table className="w-full text-sm">
                  <thead className="bg-blue-900 text-white">
                    <tr>
                      <th className={thClass}>Competencia</th>
                      <th className={thClass}>Cód</th>
                      <th className={thClass}>Ord</th>
                      <th className={thClass}>Nombre</th>
                      <th className={`${thClass} text-center w-28`}>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {factores.map(f => (
                      <tr key={f.id} className={`hover:bg-blue-50 transition-colors ${editandoId === f.id ? "bg-blue-50" : ""}`}>
                        <td className={tdClass}>{f.competencia?.nombre || f.competenciaId}</td>
                        <td className={tdClass}>{f.codigo}</td>
                        <td className={tdClass}>{f.nroOrden}</td>
                        <td className={`${tdClass} font-bold`}>{f.nombre}</td>
                        <td className={`${tdClass} text-center`}>
                          <div className="flex items-center justify-center gap-1">
                            <button onClick={() => iniciarEdicionFactor(f)} className={btnEditClass} title="Editar"><Pencil size={16} /></button>
                            <button onClick={() => handleEliminar("/factores", f.id, setFactores, f.nombre)} className={btnDeleteClass} title="Dar de baja"><Trash2 size={16} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 3. OPCIONES DE RESPUESTA (CU 24 / 29 / 30) ==================== */}
        {activeTab === "opciones" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 bg-slate-50 p-6 rounded-xl border border-slate-200 h-fit shadow-sm">
              <h3 className="text-xl font-bold text-blue-900 mb-5">{editandoId ? "Editar Opción de Rta." : "Nueva Opción de Rta."}</h3>
              <form onSubmit={handleGuardarOpcion} className="space-y-4">
                <div>
                  <LabelConAyuda texto="Nombre" ayuda="Nombre del esquema de respuestas que después vas a reutilizar en tus preguntas (ej: Frecuencia 1-3)." />
                  <input type="text" required disabled={!!editandoId} value={nombreOpcion} onChange={(e)=>setNombreOpcion(e.target.value)} className={inputClass} placeholder="Ej: Frecuencia 1-5" />
                </div>
                <div>
                  <LabelConAyuda texto="Descripción" ayuda="Aclaración breve de cuándo conviene usar esta escala de respuestas." />
                  <textarea required value={descripcionOpcion} onChange={(e)=>setDescripcionOpcion(e.target.value)} className={inputClass} rows={2}/>
                </div>

                <div className="pt-4 border-t border-slate-300 mt-2">
                  <div className="flex justify-between items-center mb-3">
                    <LabelConAyuda texto="Ítems de Respuesta" ayuda="Son los botones que ve el candidato para elegir. El orden debe ser consecutivo (1, 2, 3...) y sin textos repetidos." />
                    {!editandoId && (
                      <button type="button" onClick={() => setItemsOpcion([...itemsOpcion, { ordenVisualizacion: itemsOpcion.length + 1, descripcion: "" }])} className="text-xs bg-slate-800 text-white font-bold px-3 py-1.5 rounded hover:bg-slate-900 transition-colors">+ Agregar</button>
                    )}
                  </div>
                  {itemsOpcion.length === 0 && <p className="text-sm text-slate-500 italic bg-slate-100 p-3 rounded border border-slate-200">Agregá al menos un ítem</p>}
                  {itemsOpcion.map((item, idx) => (
                    <div key={idx} className="flex gap-2 mb-2">
                      <input type="number" min="1" required placeholder="Ord" value={item.ordenVisualizacion} onChange={(e)=>{const newItems=[...itemsOpcion]; newItems[idx].ordenVisualizacion=e.target.value ? Number(e.target.value) : ""; setItemsOpcion(newItems);}} className="w-20 px-2 py-2 border border-slate-300 text-slate-900 bg-white rounded outline-none text-sm focus:border-blue-500" />
                      <input type="text" required placeholder="Texto (Ej: A veces)" value={item.descripcion} onChange={(e)=>{const newItems=[...itemsOpcion]; newItems[idx].descripcion=e.target.value; setItemsOpcion(newItems);}} className="flex-1 px-2 py-2 border border-slate-300 text-slate-900 bg-white rounded outline-none text-sm focus:border-blue-500" />
                      {!editandoId && (
                        <button type="button" onClick={()=>{const newItems=[...itemsOpcion]; newItems.splice(idx,1); setItemsOpcion(newItems);}} className="text-white bg-red-500 hover:bg-red-700 px-2 rounded transition-colors"><X size={16}/></button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 mt-4">
                  <button type="submit" className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 text-white font-bold py-3 rounded-lg hover:bg-indigo-800 transition-colors shadow-md">
                    {editandoId ? <><Save size={18}/> Actualizar</> : <><Plus size={18}/> Guardar Opción</>}
                  </button>
                  {editandoId && (
                    <button type="button" onClick={limpiarFormularios} className="px-4 py-3 bg-slate-200 text-slate-700 font-bold rounded-lg hover:bg-slate-300 transition-colors">
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="lg:col-span-2 space-y-4">
              {/* Buscador CU 24 */}
              <form onSubmit={handleBuscarOpciones} className="flex flex-wrap gap-2 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                <input
                  type="text"
                  value={filtroNombreOpcion}
                  onChange={(e) => setFiltroNombreOpcion(e.target.value)}
                  placeholder="Buscar opción de respuesta por nombre..."
                  className="flex-1 min-w-[200px] px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 outline-none focus:border-blue-500"
                />
                <button type="submit" className="flex items-center gap-1.5 px-4 py-2 bg-blue-900 text-white text-sm font-bold rounded-lg hover:bg-blue-800 transition-colors">
                  <Search size={15} /> Buscar
                </button>
                {filtroNombreOpcion && (
                  <button type="button" onClick={handleLimpiarBusquedaOpciones} className="px-3 py-2 bg-slate-200 text-slate-700 text-sm font-bold rounded-lg hover:bg-slate-300 transition-colors">
                    Limpiar
                  </button>
                )}
              </form>

              <div className="overflow-x-auto border border-blue-900 rounded-lg shadow-sm">
                <table className="w-full text-sm">
                  <thead className="bg-blue-900 text-white">
                    <tr>
                      <th className={thClass}>Nombre</th>
                      <th className={thClass}>Descripción</th>
                      <th className={thClass}>Cant. Ítems</th>
                      <th className={`${thClass} text-center w-28`}>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {opciones.length === 0 ? (
                      <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-500 font-medium">No se encontraron opciones de respuesta.</td></tr>
                    ) : (
                      opciones.map(o => (
                        <tr key={o.id} className={`hover:bg-blue-50 transition-colors ${editandoId === o.id ? "bg-blue-50" : ""}`}>
                          <td className={`${tdClass} font-bold`}>{o.nombre}</td>
                          <td className={tdClass}>{o.descripcion}</td>
                          <td className={`${tdClass} font-bold text-center`}>{o.items?.length || 0}</td>
                          <td className={`${tdClass} text-center`}>
                            <div className="flex items-center justify-center gap-1">
                              <button onClick={() => iniciarEdicionOpcion(o)} className={btnEditClass} title="Editar"><Pencil size={16} /></button>
                              <button onClick={() => handleEliminar("/opciones-respuesta", o.id, setOpciones, o.nombre)} className={btnDeleteClass} title="Dar de baja"><Trash2 size={16} /></button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 4. PREGUNTAS (CU 20 / 21 / 22 / 23) ==================== */}
        {activeTab === "preguntas" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 bg-slate-50 p-6 rounded-xl border border-slate-200 h-fit shadow-sm">
              <h3 className="text-xl font-bold text-blue-900 mb-5">{editandoId ? "Editar Pregunta" : "Nueva Pregunta"}</h3>
              <form onSubmit={handleGuardarPregunta} className="space-y-4">
                <div>
                  <LabelConAyuda texto="Competencia" ayuda="Elegí primero la competencia para filtrar los factores disponibles (solo lectura al editar)." />
                  <select
                    required
                    disabled={!!editandoId}
                    value={competenciaPregunta}
                    onChange={(e) => { setCompetenciaPregunta(e.target.value); setFactorSeleccionado(""); }}
                    className={inputClass}
                  >
                    <option value="" disabled>Seleccionar competencia...</option>
                    {competencias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                  </select>
                </div>

                <div>
                  <LabelConAyuda texto="Factor Asociado" ayuda="Factores pertenecientes a la competencia elegida (solo lectura al editar)." />
                  <select
                    required
                    disabled={!!editandoId || !competenciaPregunta}
                    value={factorSeleccionado}
                    onChange={(e)=>setFactorSeleccionado(e.target.value)}
                    className={inputClass}
                  >
                    <option value="" disabled>{competenciaPregunta ? "Seleccionar factor..." : "Primero elegí una competencia..."}</option>
                    {factoresFiltradosPorCompetencia.map(f => <option key={f.id} value={f.id}>{f.nombre}</option>)}
                  </select>
                </div>

                <div>
                  <LabelConAyuda texto="Nombre / Título" ayuda="Título interno corto para reconocer la pregunta en la lista (no lo ve el candidato)." />
                  <input type="text" required value={nombrePregunta} onChange={(e)=>setNombrePregunta(e.target.value)} className={inputClass} placeholder="Ej: Escucha activa" />
                </div>
                <div>
                  <LabelConAyuda texto="Enunciado (La pregunta)" ayuda="Texto exacto que va a leer el candidato cuando rinda el cuestionario." />
                  <textarea required value={enunciadoPregunta} onChange={(e)=>setEnunciadoPregunta(e.target.value)} className={inputClass} rows={2} placeholder="Ej: ¿Escuchás a tus compañeros antes de opinar?"/>
                </div>
                <div>
                  <LabelConAyuda texto="Descripción (Opcional)" ayuda="Aclaración o contexto extra que aparece en letra más chica debajo de la pregunta." />
                  <input type="text" value={descripcionPregunta} onChange={(e)=>setDescripcionPregunta(e.target.value)} className={inputClass} />
                </div>

                <div>
                  <LabelConAyuda texto="Opción de Respuesta" ayuda="Elegí qué conjunto de botones (del paso 3) va a tener el candidato para responder esta pregunta." />
                  <select required value={opcionSeleccionada} onChange={(e) => handleOpcionSeleccionadaParaPregunta(e.target.value)} className={inputClass}>
                    <option value="" disabled>Seleccionar esquema...</option>
                    {opciones.map(o=><option key={o.id} value={o.id}>{o.nombre}</option>)}
                  </select>
                </div>

                {ponderaciones.length > 0 && (
                  <div className="pt-4 border-t border-slate-300 mt-2">
                    <div className="flex justify-between items-center mb-2">
                      <LabelConAyuda texto="Ponderaciones (Pesos)" ayuda="Puntaje (0 o positivo) de cada opción. La suma total de todas las opciones DEBE dar exactamente 10." />
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${Math.abs(sumaPonderaciones - 10) < 0.001 ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                        Suma: {sumaPonderaciones} / 10
                      </span>
                    </div>
                    {ponderaciones.map((pond, idx) => (
                      <div key={pond.itemOpcionId} className="flex justify-between items-center bg-white p-3 border border-slate-200 rounded-lg mb-2 shadow-sm">
                        <span className="text-sm font-bold text-slate-800 truncate mr-2">{pond._descItem}</span>
                        <input type="number" min="0" step="0.1" required placeholder="Valor" value={pond.ponderacion} onChange={(e)=>{const newP=[...ponderaciones]; newP[idx].ponderacion=e.target.value !== "" ? Number(e.target.value) : ""; setPonderaciones(newP);}} className="w-24 px-3 py-1 border border-slate-300 rounded text-slate-900 font-bold outline-none text-center focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex gap-2 mt-4">
                  <button type="submit" className="flex-1 flex items-center justify-center gap-2 bg-purple-600 text-white font-bold py-3 rounded-lg hover:bg-purple-800 transition-colors shadow-md">
                    {editandoId ? <><Save size={18}/> Actualizar</> : <><Plus size={18}/> Guardar Pregunta</>}
                  </button>
                  {editandoId && (
                    <button type="button" onClick={limpiarFormularios} className="px-4 py-3 bg-slate-200 text-slate-700 font-bold rounded-lg hover:bg-slate-300 transition-colors">
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="lg:col-span-2 space-y-4">
              {/* Buscador CU 20 */}
              <form onSubmit={handleBuscarPreguntas} className="grid grid-cols-1 sm:grid-cols-4 gap-2 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                <input
                  type="text"
                  value={filtroCompPregunta}
                  onChange={(e) => setFiltroCompPregunta(e.target.value)}
                  placeholder="Competencia..."
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 outline-none focus:border-blue-500"
                />
                <input
                  type="text"
                  value={filtroFactorPregunta}
                  onChange={(e) => setFiltroFactorPregunta(e.target.value)}
                  placeholder="Factor..."
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 outline-none focus:border-blue-500"
                />
                <input
                  type="text"
                  value={filtroNombrePregunta}
                  onChange={(e) => setFiltroNombrePregunta(e.target.value)}
                  placeholder="Nombre pregunta..."
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 outline-none focus:border-blue-500"
                />
                <div className="flex gap-1.5">
                  <button type="submit" className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-blue-900 text-white text-sm font-bold rounded-lg hover:bg-blue-800 transition-colors">
                    <Search size={15} /> Buscar
                  </button>
                  {(filtroCompPregunta || filtroFactorPregunta || filtroNombrePregunta) && (
                    <button type="button" onClick={handleLimpiarBusquedaPreguntas} className="px-2.5 py-2 bg-slate-200 text-slate-700 text-sm font-bold rounded-lg hover:bg-slate-300 transition-colors" title="Limpiar filtros">
                      <X size={16} />
                    </button>
                  )}
                </div>
              </form>

              <div className="overflow-x-auto border border-blue-900 rounded-lg shadow-sm">
                <table className="w-full text-sm">
                  <thead className="bg-blue-900 text-white">
                    <tr>
                      <th className={thClass}>Competencia</th>
                      <th className={thClass}>Factor</th>
                      <th className={thClass}>Pregunta</th>
                      <th className={`${thClass} text-center w-28`}>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {preguntas.length === 0 ? (
                      <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-500 font-medium">No se encontraron preguntas.</td></tr>
                    ) : (
                      preguntas.map(p => (
                        <tr key={p.id} className={`hover:bg-blue-50 transition-colors ${editandoId === p.id ? "bg-blue-50" : ""}`}>
                          <td className={`${tdClass} text-xs font-semibold text-blue-900`}>{p.factor?.competencia?.nombre || "—"}</td>
                          <td className={tdClass}>{p.factor?.nombre || p.factorId}</td>
                          <td className={tdClass}>
                            <span className="font-bold block">{p.nombre}</span>
                            <span className="text-xs text-slate-500 truncate block max-w-xs">{p.enunciado}</span>
                          </td>
                          <td className={`${tdClass} text-center`}>
                            <div className="flex items-center justify-center gap-1">
                              <button onClick={() => iniciarEdicionPregunta(p)} className={btnEditClass} title="Editar"><Pencil size={16} /></button>
                              <button onClick={() => handleEliminar("/preguntas", p.id, setPreguntas, p.nombre)} className={btnDeleteClass} title="Dar de baja"><Trash2 size={16} /></button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 5. PUESTOS ==================== */}
        {activeTab === "puestos" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 bg-slate-50 p-6 rounded-xl border border-slate-200 h-fit shadow-sm">
              <h3 className="text-xl font-bold text-blue-900 mb-5 flex items-center gap-2">
                <Briefcase size={20}/> {editandoId ? "Editar Puesto" : "Nuevo Puesto"}
              </h3>
              <form onSubmit={handleGuardarPuesto} className="space-y-4">
                <div className="flex gap-4">
                  <div className="w-1/2">
                    <LabelConAyuda texto="Código" ayuda="Código corto y único del puesto laboral (ej: DEV-JR, DATA)." />
                    <input type="text" required disabled={!!editandoId} value={codigoPuesto} onChange={(e)=>setCodigoPuesto(e.target.value.toUpperCase())} className={`${inputClass} uppercase`} placeholder="Ej: DEV" />
                  </div>
                  <div className="w-1/2">
                    <LabelConAyuda texto="Empresa" ayuda="Nombre de la empresa cliente que busca cubrir esta vacante." align="right" />
                    <input type="text" required value={empresaPuesto} onChange={(e)=>setEmpresaPuesto(e.target.value)} className={inputClass} placeholder="Empresa" />
                  </div>
                </div>
                <div>
                  <LabelConAyuda texto="Nombre del Puesto" ayuda="Título del cargo o rol laboral que se va a evaluar (ej: Desarrollador Backend)." />
                  <input type="text" required value={nombrePuesto} onChange={(e)=>setNombrePuesto(e.target.value)} className={inputClass} placeholder="Ej: Desarrollador Backend" />
                </div>
                <div>
                  <LabelConAyuda texto="Descripción" ayuda="Resumen breve de las tareas y responsabilidades del puesto." />
                  <textarea required value={descripcionPuesto} onChange={(e)=>setDescripcionPuesto(e.target.value)} className={inputClass} rows={3} placeholder="Detalle del puesto..."/>
                </div>

                <div className="pt-4 border-t border-slate-300 mt-2">
                  <div className="flex justify-between items-center mb-3">
                    <LabelConAyuda texto="Competencias (0-10)" ayuda="Elegí qué competencias (del paso 1) requiere este puesto y el puntaje mínimo (0 a 10) para aprobar. El cuestionario usará las preguntas de estas competencias." />
                    <button type="button" onClick={() => setCaracteristicasPuesto([...caracteristicasPuesto, { competenciaId: "", ponderacionRequerida: "" }])} className="text-xs bg-slate-800 text-white font-bold px-3 py-1.5 rounded hover:bg-slate-900 transition-colors">+ Agregar</button>
                  </div>
                  {caracteristicasPuesto.length === 0 && <p className="text-sm text-slate-500 italic bg-slate-100 p-3 rounded border border-slate-200">Agregá al menos una competencia</p>}
                  {caracteristicasPuesto.map((carac, idx) => (
                    <div key={idx} className="flex gap-2 mb-2">
                      <select required value={carac.competenciaId} onChange={(e) => { const n = [...caracteristicasPuesto]; n[idx].competenciaId = e.target.value; setCaracteristicasPuesto(n); }} className="flex-1 px-2 py-2 border border-slate-300 text-slate-900 bg-white rounded outline-none text-sm focus:border-blue-500">
                        <option value="" disabled>Competencia...</option>
                        {competencias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                      </select>
                      <input type="number" min="0" max="10" step="0.5" required placeholder="0-10" value={carac.ponderacionRequerida} onChange={(e) => { const n = [...caracteristicasPuesto]; n[idx].ponderacionRequerida = e.target.value ? Number(e.target.value) : ""; setCaracteristicasPuesto(n); }} className="w-20 px-2 py-2 border border-slate-300 text-slate-900 bg-white rounded outline-none text-sm text-center focus:border-blue-500" />
                      <button type="button" onClick={() => { const n = [...caracteristicasPuesto]; n.splice(idx, 1); setCaracteristicasPuesto(n); }} className="text-white bg-red-500 hover:bg-red-700 px-2 rounded transition-colors"><X size={16}/></button>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 mt-2">
                  <button type="submit" className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-800 transition-colors shadow-md">
                    {editandoId ? <><Save size={18}/> Actualizar</> : <><Plus size={18}/> Guardar Puesto</>}
                  </button>
                  {editandoId && (
                    <button type="button" onClick={limpiarFormularios} className="px-4 py-3 bg-slate-200 text-slate-700 font-bold rounded-lg hover:bg-slate-300 transition-colors">
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </div>
            <div className="lg:col-span-2">
              <div className="overflow-x-auto border border-blue-900 rounded-lg shadow-sm">
                <table className="w-full text-sm">
                  <thead className="bg-blue-900 text-white">
                    <tr>
                      <th className={thClass}>Código / Empresa</th>
                      <th className={thClass}>Puesto</th>
                      <th className={thClass}>Descripción</th>
                      <th className={`${thClass} text-center w-28`}>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {puestos.length === 0 ? (
                      <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-500 font-medium">No hay puestos registrados.</td></tr>
                    ) : (
                      puestos.map(p => (
                        <tr key={p.id} className={`hover:bg-blue-50 transition-colors ${editandoId === p.id ? "bg-blue-50" : ""}`}>
                          <td className={tdClass}><span className="font-bold text-blue-900">{p.codigo}</span><br/><span className="text-xs text-slate-500">{p.empresa}</span></td>
                          <td className={`${tdClass} font-bold`}>{p.nombre}</td>
                          <td className={`${tdClass} truncate max-w-xs text-xs text-slate-600`}>{p.descripcion}</td>
                          <td className={`${tdClass} text-center`}>
                            <div className="flex items-center justify-center gap-1">
                              <button onClick={() => iniciarEdicionPuesto(p)} className={btnEditClass} title="Editar"><Pencil size={16} /></button>
                              <button onClick={() => handleEliminar("/puestos", p.id, setPuestos, p.nombre)} className={btnDeleteClass} title="Dar de baja"><Trash2 size={16} /></button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}