"use client";

import { useState, useEffect, Fragment } from "react";
import { api } from "@/lib/api";
import {
  Trophy,
  ClipboardList,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Briefcase,
  ChevronDown,
  ChevronUp,
  RefreshCw,
} from "lucide-react";

export default function ReportesPage() {
  const [activeTab, setActiveTab] = useState<"merito" | "seguimiento" | "auditoria">("merito");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  // Orden de Mérito
  const [puestos, setPuestos] = useState<any[]>([]);
  const [puestoSeleccionado, setPuestoSeleccionado] = useState("");
  const [reporteMerito, setReporteMerito] = useState<any>(null);
  const [expandidoId, setExpandidoId] = useState<number | null>(null);

  // Seguimiento
  const [cuestionarios, setCuestionarios] = useState<any[]>([]);

  // Auditoría
  const [auditorias, setAuditorias] = useState<any[]>([]);

  useEffect(() => {
    api.get("/puestos").then((res) => setPuestos(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setError("");
    if (activeTab === "seguimiento") cargarSeguimiento();
    if (activeTab === "auditoria") cargarAuditoria();
  }, [activeTab]);

  const cargarOrdenMerito = async (puestoId: string) => {
    setPuestoSeleccionado(puestoId);
    setReporteMerito(null);
    setExpandidoId(null);
    if (!puestoId) return;

    setCargando(true);
    setError("");
    try {
      const res = await api.get(`/reportes/orden-merito/${puestoId}`);
      setReporteMerito(res.data);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Error al generar el orden de mérito.");
    } finally {
      setCargando(false);
    }
  };

  const cargarSeguimiento = async () => {
    setCargando(true);
    try {
      const res = await api.get("/reportes/cuestionarios");
      setCuestionarios(res.data);
    } catch (err: any) {
      setError("No se pudo cargar el seguimiento de cuestionarios.");
    } finally {
      setCargando(false);
    }
  };

  const cargarAuditoria = async () => {
    setCargando(true);
    try {
      const res = await api.get("/reportes/auditoria-bajas");
      setAuditorias(res.data);
    } catch (err: any) {
      setError("No se pudo cargar la auditoría de bajas.");
    } finally {
      setCargando(false);
    }
  };

  const formatearFecha = (fecha: string | null) => {
    if (!fecha) return "—";
    try {
      return new Date(fecha).toLocaleString("es-AR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return fecha;
    }
  };

  const badgeEstado = (estado: string) => {
    const estilos: Record<string, string> = {
      COMPLETO: "bg-emerald-100 text-emerald-800 border-emerald-200",
      EN_PROCESO: "bg-amber-100 text-amber-800 border-amber-200",
      ACTIVO: "bg-blue-100 text-blue-800 border-blue-200",
      SIN_CONTESTAR: "bg-red-100 text-red-700 border-red-200",
    };
    return (
      <span
        className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
          estilos[estado] || "bg-slate-100 text-slate-700 border-slate-200"
        }`}
      >
        {estado}
      </span>
    );
  };

  const thClass = "px-4 py-3 font-semibold text-left border-r border-blue-800 last:border-0";
  const tdClass = "px-4 py-3 text-slate-800 border-b border-slate-200";

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      {/* PESTAÑAS */}
      <div className="flex border-b border-slate-200 bg-slate-50 overflow-x-auto">
        <button
          onClick={() => setActiveTab("merito")}
          className={`px-6 py-4 text-sm font-bold flex items-center gap-2 whitespace-nowrap transition-colors ${
            activeTab === "merito"
              ? "bg-white text-blue-900 border-t-4 border-t-blue-900 border-x border-x-slate-200 -mb-px"
              : "text-slate-600 hover:text-blue-700 hover:bg-slate-100"
          }`}
        >
          <Trophy size={18} /> Orden de Mérito
        </button>
        <button
          onClick={() => setActiveTab("seguimiento")}
          className={`px-6 py-4 text-sm font-bold flex items-center gap-2 whitespace-nowrap transition-colors ${
            activeTab === "seguimiento"
              ? "bg-white text-blue-900 border-t-4 border-t-blue-900 border-x border-x-slate-200 -mb-px"
              : "text-slate-600 hover:text-blue-700 hover:bg-slate-100"
          }`}
        >
          <ClipboardList size={18} /> Seguimiento de Cuestionarios
        </button>
        <button
          onClick={() => setActiveTab("auditoria")}
          className={`px-6 py-4 text-sm font-bold flex items-center gap-2 whitespace-nowrap transition-colors ${
            activeTab === "auditoria"
              ? "bg-white text-blue-900 border-t-4 border-t-blue-900 border-x border-x-slate-200 -mb-px"
              : "text-slate-600 hover:text-blue-700 hover:bg-slate-100"
          }`}
        >
          <ShieldAlert size={18} /> Auditoría de Bajas
        </button>
      </div>

      <div className="p-6 space-y-6">
        {error && (
          <div className="p-4 bg-red-100 border border-red-200 text-red-700 rounded-lg text-sm font-bold flex items-center gap-2">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {/* ==================== 1. ORDEN DE MÉRITO ==================== */}
        {activeTab === "merito" && (
          <div className="space-y-6">
            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 flex flex-col md:flex-row md:items-end gap-4">
              <div className="flex-1">
                <label className="block text-xs font-bold text-slate-600 uppercase mb-2 flex items-center gap-1.5">
                  <Briefcase size={15} className="text-blue-900" /> Seleccionar Puesto
                </label>
                <select
                  value={puestoSeleccionado}
                  onChange={(e) => cargarOrdenMerito(e.target.value)}
                  className="w-full md:w-2/3 px-4 py-2.5 border border-slate-300 rounded-lg bg-white text-slate-900 font-semibold outline-none focus:border-blue-600"
                >
                  <option value="">-- Elegí un puesto para ver el ranking --</option>
                  {puestos.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.codigo} - {p.nombre} ({p.empresa})
                    </option>
                  ))}
                </select>
              </div>
              {reporteMerito && (
                <div className="bg-blue-900 text-white px-5 py-3 rounded-lg text-right">
                  <p className="text-xs text-blue-200 uppercase font-bold">Evaluados Completos</p>
                  <p className="text-2xl font-bold">{reporteMerito.totalEvaluadosCompletos}</p>
                </div>
              )}
            </div>

            {cargando && <p className="text-blue-900 font-bold text-center py-6">Generando ranking...</p>}

            {reporteMerito && !cargando && (
              <div className="overflow-x-auto border border-blue-900 rounded-lg shadow-sm">
                <table className="w-full text-sm">
                  <thead className="bg-blue-900 text-white">
                    <tr>
                      <th className={`${thClass} w-16 text-center`}>Pos.</th>
                      <th className={thClass}>Candidato</th>
                      <th className={thClass}>Documento</th>
                      <th className={`${thClass} text-center`}>Puntaje Total</th>
                      <th className={`${thClass} text-center`}>Perfil</th>
                      <th className={thClass}>Finalización</th>
                      <th className={`${thClass} text-center`}>Detalle</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reporteMerito.ranking.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-8 text-center text-slate-500 font-medium">
                          Todavía no hay candidatos que hayan completado la evaluación para este puesto.
                        </td>
                      </tr>
                    ) : (
                      reporteMerito.ranking.map((fila: any, idx: number) => {
                        const abierto = expandidoId === fila.cuestionarioId;
                        return (
                          <Fragment key={fila.cuestionarioId}>
                            <tr className="hover:bg-blue-50 transition-colors">
                              <td className={`${tdClass} text-center font-bold text-blue-900 text-base`}>
                                #{idx + 1}
                              </td>
                              <td className={tdClass}>
                                <p className="font-bold text-slate-900">{fila.candidato}</p>
                                <p className="text-xs text-slate-500">Legajo: {fila.nroCandidato}</p>
                              </td>
                              <td className={tdClass}>{fila.documento}</td>
                              <td className={`${tdClass} text-center font-bold text-lg text-blue-900`}>
                                {fila.puntajeTotal != null ? Number(fila.puntajeTotal).toFixed(2) : "—"}
                              </td>
                              <td className={`${tdClass} text-center`}>
                                {fila.cumplePerfil ? (
                                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                    <CheckCircle2 size={14} /> Cumple
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200">
                                    <XCircle size={14} /> No cumple
                                  </span>
                                )}
                              </td>
                              <td className={`${tdClass} text-xs text-slate-600`}>
                                {formatearFecha(fila.fechaFinalizacion)}
                              </td>
                              <td className={`${tdClass} text-center`}>
                                <button
                                  onClick={() => setExpandidoId(abierto ? null : fila.cuestionarioId)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 hover:bg-blue-100 text-blue-900 transition-colors"
                                >
                                  {abierto ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                                  {abierto ? "Ocultar" : "Ver"}
                                </button>
                              </td>
                            </tr>

                            {abierto && (
                              <tr className="bg-slate-50">
                                <td colSpan={7} className="px-6 py-4 border-b border-slate-200">
                                  <p className="text-xs font-bold uppercase text-blue-900 mb-3">
                                    Desglose por Competencia
                                  </p>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {(fila.detalleCompetencias || []).map((comp: any, i: number) => (
                                      <div
                                        key={i}
                                        className={`p-3 rounded-lg border bg-white flex items-center justify-between ${
                                          comp.cumple ? "border-emerald-300" : "border-red-300"
                                        }`}
                                      >
                                        <div>
                                          <p className="font-bold text-slate-900 text-sm">{comp.competencia}</p>
                                          <p className="text-xs text-slate-500">
                                            Obtenido: <span className="font-bold text-slate-800">{Number(comp.puntajeObtenido).toFixed(2)}</span> / Req: {comp.puntajeRequerido}
                                          </p>
                                        </div>
                                        {comp.cumple ? (
                                          <CheckCircle2 size={20} className="text-emerald-600 shrink-0" />
                                        ) : (
                                          <XCircle size={20} className="text-red-500 shrink-0" />
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </td>
                              </tr>
                            )}
                          </Fragment>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ==================== 2. SEGUIMIENTO DE CUESTIONARIOS ==================== */}
        {activeTab === "seguimiento" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-blue-900">Estado General de Cuestionarios</h3>
              <button
                onClick={cargarSeguimiento}
                className="flex items-center gap-1.5 text-xs font-bold bg-blue-900 hover:bg-blue-800 text-white px-4 py-2 rounded-lg transition-colors"
              >
                <RefreshCw size={14} /> Actualizar
              </button>
            </div>

            <div className="overflow-x-auto border border-blue-900 rounded-lg shadow-sm">
              <table className="w-full text-sm">
                <thead className="bg-blue-900 text-white">
                  <tr>
                    <th className={thClass}>Candidato</th>
                    <th className={thClass}>Puesto</th>
                    <th className={`${thClass} text-center`}>Clave</th>
                    <th className={`${thClass} text-center`}>Estado</th>
                    <th className={`${thClass} text-center`}>Accesos</th>
                    <th className={thClass}>Último Ingreso</th>
                    <th className={`${thClass} text-center`}>Puntaje</th>
                  </tr>
                </thead>
                <tbody>
                  {cuestionarios.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-slate-500 font-medium">
                        No hay cuestionarios registrados todavía.
                      </td>
                    </tr>
                  ) : (
                    cuestionarios.map((c) => (
                      <tr key={c.cuestionarioId} className="hover:bg-blue-50 transition-colors">
                        <td className={`${tdClass} font-bold`}>{c.candidato}</td>
                        <td className={tdClass}>{c.puesto}</td>
                        <td className={`${tdClass} text-center font-mono font-bold text-blue-900`}>
                          {c.claveIngreso}
                        </td>
                        <td className={`${tdClass} text-center`}>{badgeEstado(c.estado)}</td>
                        <td className={`${tdClass} text-center font-bold`}>{c.cantidadAccesos ?? 0}</td>
                        <td className={`${tdClass} text-xs text-slate-600`}>
                          {formatearFecha(c.ultimoIngreso)}
                        </td>
                        <td className={`${tdClass} text-center font-bold text-blue-900`}>
                          {c.puntajeTotalObtenido != null ? Number(c.puntajeTotalObtenido).toFixed(2) : "—"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== 3. AUDITORÍA DE BAJAS ==================== */}
        {activeTab === "auditoria" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-blue-900">Registro de Auditoría de Bajas</h3>
              <button
                onClick={cargarAuditoria}
                className="flex items-center gap-1.5 text-xs font-bold bg-blue-900 hover:bg-blue-800 text-white px-4 py-2 rounded-lg transition-colors"
              >
                <RefreshCw size={14} /> Actualizar
              </button>
            </div>

            <div className="overflow-x-auto border border-blue-900 rounded-lg shadow-sm">
              <table className="w-full text-sm">
                <thead className="bg-blue-900 text-white">
                  <tr>
                    <th className={thClass}>ID</th>
                    <th className={thClass}>Entidad / Tabla</th>
                    <th className={thClass}>Usuario</th>
                    <th className={thClass}>Fecha</th>
                    <th className={thClass}>Detalle</th>
                  </tr>
                </thead>
                <tbody>
                  {auditorias.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-slate-500 font-medium">
                        No hay registros de bajas auditadas.
                      </td>
                    </tr>
                  ) : (
                    auditorias.map((a, idx) => (
                      <tr key={a.id ?? idx} className="hover:bg-blue-50 transition-colors">
    <td className={`${tdClass} font-bold`}>{a.id ?? idx + 1}</td>
    <td className={`${tdClass} font-bold text-blue-900`}>
      {a.entidadAfectada || "—"}{" "}
      {a.idEntidad != null && (
        <span className="text-xs font-normal text-slate-500">(ID: {a.idEntidad})</span>
      )}
    </td>
    <td className={tdClass}>{a.usuarioResponsable || "—"}</td>
    <td className={`${tdClass} text-xs text-slate-600`}>
      {formatearFecha(a.fechaHora)}
    </td>
    <td className={tdClass}>
      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200">
        {a.accion || "—"}
      </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}