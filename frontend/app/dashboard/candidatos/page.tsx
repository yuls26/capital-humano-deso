"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Plus, Pencil, Trash2, AlertCircle, CheckCircle2, RefreshCw, UploadCloud, FileText, X } from "lucide-react";

export default function CandidatosPage() {
  const [candidatos, setCandidatos] = useState<any[]>([]);
  const [modoCarga, setModoCarga] = useState<"manual" | "csv">("manual");
  const [mensaje, setMensaje] = useState({ tipo: "", texto: "" });
  const [editandoId, setEditandoId] = useState<number | null>(null);

  // Estados Manuales Completos
  const [nroCandidato, setNroCandidato] = useState("");
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [tipoDocumento, setTipoDocumento] = useState("DNI");
  const [nroDocumento, setNroDocumento] = useState("");
  const [fechaNacimiento, setFechaNacimiento] = useState("");
  const [genero, setGenero] = useState("M");
  const [nacionalidad, setNacionalidad] = useState("Argentina");
  const [email, setEmail] = useState("");
  const [escolaridad, setEscolaridad] = useState("Secundaria Completa");
  const [claveIngreso, setClaveIngreso] = useState("");

  // Estado CSV
  const [archivoCsv, setArchivoCsv] = useState<File | null>(null);
  const [resumenCsv, setResumenCsv] = useState<{
    creados: number;
    actualizados: number;
    eliminados: number;
    errores: string[];
  } | null>(null);

  const cargarCandidatos = async () => {
    try {
      const res = await api.get("/candidatos");
      setCandidatos(res.data);
    } catch (err) { }
  };

  useEffect(() => { cargarCandidatos(); }, []);

  const mostrarMensaje = (tipo: string, texto: string) => {
    setMensaje({ tipo, texto }); setTimeout(() => setMensaje({ tipo: "", texto: "" }), 4000);
  };

  const getHeaders = () => {
    const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");
    return { headers: { "X-Usuario": usuario.username } };
  };

  const generarClave = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let clave = "";
    for (let i = 0; i < 8; i++) clave += chars.charAt(Math.floor(Math.random() * chars.length));
    setClaveIngreso(clave);
  };

  const generarNroCandidato = () => {
    setNroCandidato(Math.floor(100000 + Math.random() * 900000).toString());
  };

  const limpiarFormulario = () => {
    setEditandoId(null);
    setNroCandidato(""); setNombre(""); setApellido(""); setTipoDocumento("DNI");
    setNroDocumento(""); setFechaNacimiento(""); setGenero("M");
    setNacionalidad("Argentina"); setEmail(""); setEscolaridad("Secundaria Completa");
    setClaveIngreso("");
  };

  const handleEditarClick = (c: any) => {
    setModoCarga("manual");
    setEditandoId(c.id);
    setNroCandidato(String(c.nroCandidato ?? ""));
    setNombre(c.nombre ?? "");
    setApellido(c.apellido ?? "");
    setTipoDocumento(c.tipoDocumento ?? "DNI");
    setNroDocumento(c.nroDocumento ?? "");
    setFechaNacimiento(c.fechaNacimiento ?? "");
    setGenero(c.genero ?? "M");
    setNacionalidad(c.nacionalidad ?? "Argentina");
    setEmail(c.email ?? "");
    setEscolaridad(c.escolaridad ?? "Secundaria Completa");
    setClaveIngreso(c.claveIngreso ?? "");
  };

  const handleEliminarClick = async (c: any) => {
    if (!confirm(`¿Seguro que querés eliminar a ${c.apellido}, ${c.nombre}?`)) return;
    try {
      await api.delete(`/candidatos/${c.id}`, getHeaders());
      mostrarMensaje("exito", "Candidato eliminado correctamente");
      if (editandoId === c.id) limpiarFormulario();
      cargarCandidatos();
    } catch (error: any) {
      mostrarMensaje("error", error.response?.data?.message || error.message || "Error al eliminar candidato");
    }
  };

  const handleCrearManual = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      nroCandidato: Number(nroCandidato), nombre, apellido, tipoDocumento, nroDocumento,
      fechaNacimiento, genero, nacionalidad, email, escolaridad, claveIngreso
    };

    try {
      if (editandoId !== null) {
        await api.put(`/candidatos/${editandoId}`, payload, getHeaders());
        mostrarMensaje("exito", "Candidato actualizado correctamente");
      } else {
        await api.post("/candidatos", payload, getHeaders());
        mostrarMensaje("exito", "Candidato registrado correctamente");
      }
      limpiarFormulario();
      cargarCandidatos();
    } catch (error: any) {
      mostrarMensaje("error", error.response?.data?.message || error.message || "Error al guardar candidato");
    }
  };

  const handleImportarCsv = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!archivoCsv) return mostrarMensaje("error", "Por favor seleccioná un archivo CSV");
    const formData = new FormData(); formData.append("file", archivoCsv);
    try {
      const res = await api.post("/candidatos/importar-csv", formData, {
        headers: { "Content-Type": "multipart/form-data", ...getHeaders().headers }
      });
      setResumenCsv(res.data);
      mostrarMensaje("exito", "Lote importado con éxito");
      setArchivoCsv(null);
      cargarCandidatos();
    } catch (error: any) {
      mostrarMensaje("error", error.response?.data?.message || error.message);
    }
  };

  const inputClass = "w-full px-3 py-2 border border-slate-300 text-slate-900 bg-white rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all";
  const labelClass = "block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide";
  const thClass = "px-4 py-3 font-semibold text-left border-r border-blue-800 last:border-0";
  const tdClass = "px-4 py-3 text-slate-800 border-b border-slate-200";

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-blue-900">Gestión de Candidatos</h2>

      {mensaje.texto && (
        <div className={`p-4 rounded-lg flex items-center gap-2 text-sm font-bold shadow-sm ${mensaje.tipo === "error" ? "bg-red-100 text-red-700 border border-red-200" : "bg-emerald-100 text-emerald-800 border border-emerald-200"}`}>
          {mensaje.tipo === "error" ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
          {mensaje.texto}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">

        {/* PANEL IZQUIERDO */}
        <div className="xl:col-span-5 bg-slate-50 rounded-xl border border-slate-200 shadow-sm h-fit overflow-hidden">
          <div className="flex border-b border-slate-200 bg-white">
            <button onClick={() => setModoCarga("manual")} className={`flex-1 py-3 text-sm font-bold transition-colors ${modoCarga === "manual" ? "text-blue-700 border-b-2 border-blue-700 bg-blue-50" : "text-slate-500 hover:bg-slate-50"}`}>
              {editandoId !== null ? "Editar Candidato" : "Carga Manual"}
            </button>
            <button onClick={() => { setModoCarga("csv"); limpiarFormulario(); }} className={`flex-1 py-3 text-sm font-bold transition-colors ${modoCarga === "csv" ? "text-blue-700 border-b-2 border-blue-700 bg-blue-50" : "text-slate-500 hover:bg-slate-50"}`}>
              Importar CSV
            </button>
          </div>

          <div className="p-6">
            {modoCarga === "manual" ? (
              <form onSubmit={handleCrearManual} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className={labelClass}>Nro. Candidato (ID Interno)</label>
                    <div className="flex gap-2">
                      <input type="number" required value={nroCandidato} onChange={(e)=>setNroCandidato(e.target.value)} className={inputClass} placeholder="Ej: 102345" />
                      <button type="button" onClick={generarNroCandidato} className="bg-slate-200 text-slate-700 px-3 rounded-lg hover:bg-slate-300 transition-colors" title="Generar ID aleatorio"><RefreshCw size={16} /></button>
                    </div>
                  </div>
                  <div><label className={labelClass}>Nombre</label><input type="text" required value={nombre} onChange={(e)=>setNombre(e.target.value)} className={inputClass} /></div>
                  <div><label className={labelClass}>Apellido</label><input type="text" required value={apellido} onChange={(e)=>setApellido(e.target.value)} className={inputClass} /></div>

                  <div><label className={labelClass}>Tipo Doc.</label><select value={tipoDocumento} onChange={(e)=>setTipoDocumento(e.target.value)} className={inputClass}><option value="DNI">DNI</option><option value="PAS">Pasaporte</option></select></div>
                  <div><label className={labelClass}>Nro. Documento</label><input type="text" required value={nroDocumento} onChange={(e)=>setNroDocumento(e.target.value)} className={inputClass} /></div>

                  <div><label className={labelClass}>F. Nacimiento</label><input type="date" required value={fechaNacimiento} onChange={(e)=>setFechaNacimiento(e.target.value)} className={inputClass} /></div>
                  <div><label className={labelClass}>Género</label><select value={genero} onChange={(e)=>setGenero(e.target.value)} className={inputClass}><option value="M">Femenino (M)</option><option value="H">Masculino (H)</option><option value="X">Otro (X)</option></select></div>

                  <div><label className={labelClass}>Nacionalidad</label><input type="text" required value={nacionalidad} onChange={(e)=>setNacionalidad(e.target.value)} className={inputClass} /></div>
                  <div><label className={labelClass}>Escolaridad</label><select value={escolaridad} onChange={(e)=>setEscolaridad(e.target.value)} className={inputClass}><option value="Secundaria Incompleta">Sec. Incompleta</option><option value="Secundaria Completa">Sec. Completa</option><option value="Terciario">Terciario</option><option value="Universitario">Universitario</option></select></div>

                  <div className="col-span-2"><label className={labelClass}>Email</label><input type="email" required value={email} onChange={(e)=>setEmail(e.target.value)} className={inputClass} /></div>

                  <div className="col-span-2">
                    <label className={labelClass}>Clave de Ingreso</label>
                    <div className="flex gap-2">
                      <input type="text" required maxLength={8} value={claveIngreso} onChange={(e)=>setClaveIngreso(e.target.value.toUpperCase())} className={`${inputClass} font-mono font-bold tracking-widest uppercase`} placeholder="ABC12345" />
                      <button type="button" onClick={generarClave} className="bg-slate-800 text-white px-3 rounded-lg hover:bg-slate-900 transition-colors flex items-center justify-center"><RefreshCw size={18} /></button>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 mt-4">
                  <button type="submit" className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-800 transition-colors shadow-md">
                    {editandoId !== null ? <><Pencil size={18}/> Guardar Cambios</> : <><Plus size={18}/> Registrar Candidato</>}
                  </button>
                  {editandoId !== null && (
                    <button type="button" onClick={limpiarFormulario} className="px-4 py-3 bg-slate-200 text-slate-700 font-bold rounded-lg hover:bg-slate-300 transition-colors flex items-center gap-1">
                      <X size={18}/> Cancelar
                    </button>
                  )}
                </div>
              </form>
            ) : (
              <form onSubmit={handleImportarCsv} className="space-y-4">
                <div className="border-2 border-dashed border-blue-300 rounded-xl p-8 flex flex-col items-center justify-center text-center bg-white hover:bg-blue-50 transition-colors">
                  <UploadCloud size={40} className="text-blue-500 mb-3" />
                  <p className="text-sm font-bold text-slate-700 mb-1">Subí tu archivo CSV</p>
                  <input type="file" accept=".csv" id="file-upload" className="hidden" onChange={(e) => setArchivoCsv(e.target.files ? e.target.files[0] : null)} />
                  <label htmlFor="file-upload" className="cursor-pointer bg-blue-100 text-blue-700 font-bold px-4 py-2 rounded-lg hover:bg-blue-200 mt-2 text-sm">Seleccionar Archivo</label>
                </div>
                {archivoCsv && <div className="flex items-center gap-2 text-sm font-bold text-emerald-700 bg-emerald-50 p-3 rounded-lg border border-emerald-200"><FileText size={18} /> {archivoCsv.name} listo.</div>}
                <button type="submit" className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white font-bold py-3 rounded-lg hover:bg-indigo-800 transition-colors"><UploadCloud size={18}/> Procesar Lote</button>

                {resumenCsv && (
                  <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3 shadow-sm">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold uppercase text-slate-600">Resultado de la importación</p>
                      <button type="button" onClick={() => setResumenCsv(null)} className="text-xs text-slate-400 hover:text-slate-600">Ocultar</button>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-2">
                        <p className="text-lg font-bold text-emerald-700">{resumenCsv.creados ?? 0}</p>
                        <p className="text-[11px] font-bold text-emerald-800 uppercase">Creados</p>
                      </div>
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-2">
                        <p className="text-lg font-bold text-blue-700">{resumenCsv.actualizados ?? 0}</p>
                        <p className="text-[11px] font-bold text-blue-800 uppercase">Actualizados</p>
                      </div>
                      <div className="bg-amber-50 border border-amber-200 rounded-lg p-2">
                        <p className="text-lg font-bold text-amber-700">{resumenCsv.eliminados ?? 0}</p>
                        <p className="text-[11px] font-bold text-amber-800 uppercase">Eliminados</p>
                      </div>
                    </div>
                    {resumenCsv.errores && resumenCsv.errores.length > 0 && (
                      <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-xs text-red-700 space-y-1 max-h-32 overflow-y-auto">
                        <p className="font-bold">Errores ({resumenCsv.errores.length}):</p>
                        {resumenCsv.errores.map((err, i) => <p key={i}>• {err}</p>)}
                      </div>
                    )}
                  </div>
                )}
              </form>
            )}
          </div>
        </div>

        {/* TABLA DERECHA */}
        <div className="xl:col-span-7">
          <div className="overflow-x-auto border border-blue-900 rounded-lg shadow-sm bg-white">
            <table className="w-full text-sm">
              <thead className="bg-blue-900 text-white">
                <tr>
                  <th className={thClass}>Candidato</th>
                  <th className={thClass}>Nro / Doc</th>
                  <th className={thClass}>Email</th>
                  <th className={`${thClass} text-center`}>Clave</th>
                  <th className={`${thClass} text-center`}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {candidatos.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500 font-medium">No hay candidatos.</td></tr>
                ) : (
                  candidatos.map((c) => (
                    <tr key={c.id} className="hover:bg-blue-50 transition-colors">
                      <td className={tdClass}>
                        <p className="font-bold">{c.apellido}, {c.nombre}</p>
                        <p className="text-xs text-slate-500">{c.nacionalidad} • {c.escolaridad}</p>
                      </td>
                      <td className={tdClass}>
                        <p className="font-bold">Legajo: {c.nroCandidato}</p>
                        <p className="text-xs text-slate-500">{c.tipoDocumento} {c.nroDocumento}</p>
                      </td>
                      <td className={tdClass}>{c.email}</td>
                      <td className={`${tdClass} text-center font-mono font-bold text-slate-600 tracking-wider`}>{c.claveIngreso}</td>
                      <td className={`${tdClass} text-center`}>
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEditarClick(c)}
                            className="p-1.5 text-blue-700 hover:bg-blue-100 rounded-lg transition-colors"
                            title="Editar candidato"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEliminarClick(c)}
                            className="p-1.5 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                            title="Eliminar candidato"
                          >
                            <Trash2 size={16} />
                          </button>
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
    </div>
  );
}