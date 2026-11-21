"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { PlayCircle, CheckCircle2, AlertCircle, Users, Briefcase, KeyRound, Copy, Check, FileSpreadsheet } from "lucide-react";

export default function EvaluacionesPage() {
  const [puestos, setPuestos] = useState<any[]>([]);
  const [candidatos, setCandidatos] = useState<any[]>([]);

  // Estado del formulario
  const [puestoIdSeleccionado, setPuestoIdSeleccionado] = useState<string>("");
  const [candidatosSeleccionados, setCandidatosSeleccionados] = useState<number[]>([]);
  const [mensaje, setMensaje] = useState({ tipo: "", texto: "" });

  // Claves generadas en la última evaluación
  const [evaluacionGenerada, setEvaluacionGenerada] = useState<any>(null);
  const [claveCopiada, setClaveCopiada] = useState<string | null>(null);

  const cargarDatos = async () => {
    try {
      const [resPuestos, resCandidatos] = await Promise.all([
        api.get("/puestos"),
        api.get("/candidatos")
      ]);
      setPuestos(resPuestos.data);
      setCandidatos(resCandidatos.data);
    } catch (err) { }
  };

  useEffect(() => { cargarDatos(); }, []);

  const mostrarMensaje = (tipo: string, texto: string) => {
    setMensaje({ tipo, texto });
    setTimeout(() => setMensaje({ tipo: "", texto: "" }), 5000);
  };

  const getHeaders = () => {
    const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");
    return { headers: { "X-Usuario": usuario.username } };
  };

  const toggleCandidato = (id: number) => {
    if (candidatosSeleccionados.includes(id)) {
      setCandidatosSeleccionados(candidatosSeleccionados.filter((cId) => cId !== id));
    } else {
      setCandidatosSeleccionados([...candidatosSeleccionados, id]);
    }
  };

  const seleccionarTodos = () => {
    if (candidatosSeleccionados.length === candidatos.length) {
      setCandidatosSeleccionados([]);
    } else {
      setCandidatosSeleccionados(candidatos.map(c => c.id));
    }
  };

  const copiarClave = (clave: string) => {
    navigator.clipboard.writeText(clave);
    setClaveCopiada(clave);
    setTimeout(() => setClaveCopiada(null), 2000);
  };

  const exportarClavesExcel = () => {
    if (!evaluacionGenerada?.cuestionarios?.length) return;

    const ahora = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    const fechaHora = `${ahora.getFullYear()}-${pad(ahora.getMonth() + 1)}-${pad(ahora.getDate())}-${pad(ahora.getHours())}-${pad(ahora.getMinutes())}`;
    const nombreFuncion = (evaluacionGenerada.puesto?.nombre || "Funcion")
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, "_");
    const nombreArchivo = `${fechaHora}-${nombreFuncion}.xls`;

    const filas = evaluacionGenerada.cuestionarios.map((cuest: any) => `
      <tr>
        <td>${cuest.candidato?.apellido ?? ""}</td>
        <td>${cuest.candidato?.nombre ?? ""}</td>
        <td>${cuest.candidato?.tipoDocumento ?? ""}</td>
        <td>${cuest.candidato?.nroDocumento ?? ""}</td>
        <td>${cuest.claveIngreso ?? ""}</td>
      </tr>
    `).join("");

    const htmlExcel = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:x="urn:schemas-microsoft-com:office:excel"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="UTF-8" /></head>
      <body>
        <table border="1">
          <thead>
            <tr>
              <th>Apellido</th>
              <th>Nombre</th>
              <th>Tipo Documento</th>
              <th>Nro Documento</th>
              <th>Clave de Ingreso</th>
            </tr>
          </thead>
          <tbody>${filas}</tbody>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob(["\ufeff", htmlExcel], { type: "application/vnd.ms-excel;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = nombreArchivo;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleGenerarEvaluacion = async () => {
    if (!puestoIdSeleccionado) {
      return mostrarMensaje("error", "Por favor, seleccioná un puesto a evaluar.");
    }
    if (candidatosSeleccionados.length === 0) {
      return mostrarMensaje("error", "Debés seleccionar al menos un candidato.");
    }

    try {
      const payload = {
        puestoId: Number(puestoIdSeleccionado),
        candidatosIds: candidatosSeleccionados
      };

      const res = await api.post("/evaluaciones", payload, getHeaders());

      setEvaluacionGenerada(res.data);
      mostrarMensaje("exito", "¡Evaluación generada con éxito! Ya podés entregar o exportar las claves de ingreso.");
      setPuestoIdSeleccionado("");
      setCandidatosSeleccionados([]);
    } catch (error: any) {
      mostrarMensaje("error", error.response?.data?.message || error.message || "Ocurrió un error al generar la evaluación.");
    }
  };

  const thClass = "px-4 py-3 font-semibold text-left border-r border-blue-800 last:border-0";
  const tdClass = "px-4 py-3 text-slate-800 border-b border-slate-200";

  return (
    <div className="space-y-6 max-w-5xl mx-auto">

      <div className="flex items-center justify-between border-b-2 border-blue-900 pb-2">
        <h2 className="text-2xl font-bold text-blue-900 flex items-center gap-2">
          <PlayCircle size={28} /> Generar Evaluaciones
        </h2>
      </div>

      {mensaje.texto && (
        <div className={`p-4 rounded-lg flex items-center gap-2 text-sm font-bold shadow-sm ${mensaje.tipo === "error" ? "bg-red-100 text-red-700 border border-red-200" : "bg-emerald-100 text-emerald-800 border border-emerald-200"}`}>
          {mensaje.tipo === "error" ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
          {mensaje.texto}
        </div>
      )}

      {/* RESULTADO: CLAVES GENERADAS */}
      {evaluacionGenerada && evaluacionGenerada.cuestionarios?.length > 0 && (
        <div className="bg-emerald-50 p-6 rounded-xl border-2 border-emerald-500 shadow-md space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200 pb-2">
            <h3 className="text-lg font-bold text-emerald-900 flex items-center gap-2">
              <KeyRound size={20} /> Claves de Ingreso Generadas — {evaluacionGenerada.puesto?.nombre}
            </h3>
            <div className="flex items-center gap-3">
              <button
                onClick={exportarClavesExcel}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white transition-colors shadow-sm"
              >
                <FileSpreadsheet size={15} /> Exportar Excel (.xls)
              </button>
              <button
                onClick={() => setEvaluacionGenerada(null)}
                className="text-xs font-bold text-emerald-800 hover:underline"
              >
                Ocultar
              </button>
            </div>
          </div>
          <div className="overflow-x-auto bg-white border border-emerald-300 rounded-lg">
            <table className="w-full text-sm">
              <thead className="bg-emerald-700 text-white">
                <tr>
                  <th className="px-4 py-2.5 text-left">Candidato</th>
                  <th className="px-4 py-2.5 text-left">Documento</th>
                  <th className="px-4 py-2.5 text-left">Clave de Ingreso</th>
                  <th className="px-4 py-2.5 text-center">Acción</th>
                </tr>
              </thead>
              <tbody>
                {evaluacionGenerada.cuestionarios.map((cuest: any) => (
                  <tr key={cuest.id} className="border-b border-slate-200 last:border-0">
                    <td className="px-4 py-3 font-bold text-slate-900">
                      {cuest.candidato?.apellido}, {cuest.candidato?.nombre}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {cuest.candidato?.tipoDocumento} {cuest.candidato?.nroDocumento}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono font-bold text-base bg-slate-100 text-blue-900 px-3 py-1 rounded border border-slate-300 tracking-widest">
                        {cuest.claveIngreso}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => copiarClave(cuest.claveIngreso)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-900 hover:bg-blue-800 text-white transition-colors"
                      >
                        {claveCopiada === cuest.claveIngreso ? (
                          <><Check size={14} /> Copiada</>
                        ) : (
                          <><Copy size={14} /> Copiar</>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PASO 1: Elegir Puesto */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b pb-2">
          <Briefcase size={20} className="text-blue-600"/> 1. Seleccionar Puesto a Evaluar
        </h3>
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Puesto / Búsqueda Activa</label>
          <select
            value={puestoIdSeleccionado}
            onChange={(e) => setPuestoIdSeleccionado(e.target.value)}
            className="w-full md:w-1/2 px-4 py-3 border border-slate-300 rounded-lg text-slate-900 font-medium focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="">-- Elegí un puesto de la lista --</option>
            {puestos.map(p => (
              <option key={p.id} value={p.id}>{p.codigo} - {p.nombre} ({p.empresa})</option>
            ))}
          </select>
        </div>
      </div>

      {/* PASO 2: Elegir Candidatos */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b pb-2">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Users size={20} className="text-blue-600"/> 2. Seleccionar Candidatos
          </h3>
          <span className="text-sm font-bold bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
            {candidatosSeleccionados.length} seleccionados
          </span>
        </div>

        <div className="overflow-x-auto border border-blue-900 rounded-lg shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-blue-900 text-white">
              <tr>
                <th className={`${thClass} w-16 text-center`}>
                  <input type="checkbox" onChange={seleccionarTodos} checked={candidatos.length > 0 && candidatosSeleccionados.length === candidatos.length} className="w-4 h-4 accent-blue-500 cursor-pointer"/>
                </th>
                <th className={thClass}>Candidato</th>
                <th className={thClass}>Documento</th>
              </tr>
            </thead>
            <tbody>
              {candidatos.length === 0 ? (
                <tr><td colSpan={3} className="px-4 py-8 text-center text-slate-500 font-medium">No hay candidatos registrados en el sistema.</td></tr>
              ) : (
                candidatos.map((c) => (
                  <tr key={c.id} onClick={() => toggleCandidato(c.id)} className={`hover:bg-blue-50 transition-colors cursor-pointer ${candidatosSeleccionados.includes(c.id) ? 'bg-blue-50/50' : ''}`}>
                    <td className={`${tdClass} text-center`}>
                      <input type="checkbox" checked={candidatosSeleccionados.includes(c.id)} readOnly className="w-4 h-4 accent-blue-600 cursor-pointer"/>
                    </td>
                    <td className={tdClass}>
                      <p className="font-bold text-slate-900">{c.apellido}, {c.nombre}</p>
                      <p className="text-xs text-slate-500">Legajo: {c.nroCandidato}</p>
                    </td>
                    <td className={tdClass}>{c.tipoDocumento} {c.nroDocumento}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* PASO 3: Ejecutar */}
      <div className="flex justify-end pt-4">
        <button
          onClick={handleGenerarEvaluacion}
          className="bg-blue-700 hover:bg-blue-900 text-white font-bold py-3 px-8 rounded-lg shadow-lg flex items-center gap-2 transition-colors transform hover:scale-105"
        >
          <PlayCircle size={20} /> Generar Evaluaciones y Cuestionarios
        </button>
      </div>

    </div>
  );
}