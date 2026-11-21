"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { CheckCircle2, AlertCircle, ArrowRight, LogOut, ClipboardList } from "lucide-react";

export default function CuestionarioPage() {
  const router = useRouter();
  const [sesion, setSesion] = useState<any>(null);
  const [cuestionario, setCuestionario] = useState<any>(null);
  const [respuestasBloque, setRespuestasBloque] = useState<Record<number, number>>({});
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem("sesionCandidato");
    if (!raw) {
      router.push("/");
      return;
    }
    const data = JSON.parse(raw);
    setSesion(data);
    cargarCuestionario(data.cuestionarioId);
  }, [router]);

  const cargarCuestionario = async (id: number) => {
    try {
      const res = await api.get(`/evaluaciones/cuestionarios/${id}`);
      setCuestionario(res.data);
    } catch (err: any) {
      setError("No se pudo cargar el cuestionario.");
    }
  };

  const cerrarSesion = () => {
    localStorage.removeItem("sesionCandidato");
    router.push("/");
  };

  if (!cuestionario || !sesion) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <p className="text-blue-900 font-bold text-lg">Cargando evaluación...</p>
      </div>
    );
  }

  const bloquesOrdenados = [...(cuestionario.bloques || [])].sort(
    (a, b) => a.numeroBloque - b.numeroBloque
  );
  const bloqueActual = bloquesOrdenados.find((b) => !b.respondido);
  const totalBloques = bloquesOrdenados.length;
  const completado = cuestionario.estado === "COMPLETO" || !bloqueActual;

  const seleccionarOpcion = (preguntaCuestionarioId: number, itemId: number) => {
    setRespuestasBloque((prev) => ({
      ...prev,
      [preguntaCuestionarioId]: itemId,
    }));
  };

  const handleEnviarBloque = async () => {
    if (!bloqueActual) return;
    setError("");

    const preguntasBloque = bloqueActual.preguntas || [];
    if (Object.keys(respuestasBloque).length < preguntasBloque.length) {
      return setError("Debés responder todas las preguntas de este bloque antes de continuar.");
    }

    setEnviando(true);
    try {
      const payload = {
        respuestas: preguntasBloque.map((pc: any) => ({
          preguntaCuestionarioId: pc.id,
          itemSeleccionadoId: respuestasBloque[pc.id],
        })),
      };

      const res = await api.post(
        `/evaluaciones/cuestionarios/${cuestionario.id}/bloques/${bloqueActual.numeroBloque}`,
        payload
      );

      setCuestionario(res.data);
      setRespuestasBloque({});
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Ocurrió un error al guardar tus respuestas."
      );
    } finally {
      setEnviando(false);
    }
  };

  if (completado) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="max-w-lg w-full bg-white rounded-2xl shadow-xl border border-slate-200 p-10 text-center space-y-5">
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 size={48} />
          </div>
          <h1 className="text-2xl font-bold text-blue-900">
            ¡Evaluación Finalizada!
          </h1>
          <p className="text-slate-600">
            Muchas gracias, <span className="font-bold text-slate-900">{sesion.nombreCompleto}</span>.
            Tus respuestas para el puesto <span className="font-bold text-blue-900">{sesion.puestoNombre}</span> fueron registradas correctamente.
          </p>
          <button
            onClick={cerrarSesion}
            className="bg-blue-900 hover:bg-blue-800 text-white font-bold px-8 py-3 rounded-lg shadow-md transition-colors"
          >
            Salir del Portal
          </button>
        </div>
      </div>
    );
  }

  const preguntasOrdenadas = [...(bloqueActual.preguntas || [])].sort(
    (a, b) => a.ordenEnBloque - b.ordenEnBloque
  );
  const progreso = Math.round(((bloqueActual.numeroBloque - 1) / totalBloques) * 100);

  return (
    <div className="min-h-screen bg-slate-100 pb-12">
      {/* Cabecera */}
      <header className="bg-blue-900 text-white shadow-md">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-blue-200 uppercase font-bold tracking-wider">
              Evaluación en curso
            </p>
            <h1 className="text-lg font-bold">{sesion.puestoNombre}</h1>
            <p className="text-sm text-blue-100">{sesion.nombreCompleto}</p>
          </div>
          <button
            onClick={cerrarSesion}
            className="flex items-center gap-2 text-sm bg-blue-800 hover:bg-blue-700 px-4 py-2 rounded-lg font-semibold transition-colors"
          >
            <LogOut size={16} /> Salir
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 mt-8 space-y-6">
        {/* Barra de Progreso */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center text-sm font-bold text-blue-900 mb-2">
            <span className="flex items-center gap-2">
              <ClipboardList size={18} /> Bloque {bloqueActual.numeroBloque} de {totalBloques}
            </span>
            <span>{progreso}% completado</span>
          </div>
          <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-blue-700 h-full transition-all duration-300"
              style={{ width: `${progreso}%` }}
            />
          </div>
        </div>

        {error && (
          <div className="p-4 bg-red-100 border border-red-200 text-red-700 rounded-xl text-sm font-bold flex items-center gap-2">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {/* Preguntas del Bloque */}
        <div className="space-y-5">
          {preguntasOrdenadas.map((pc: any, idx: number) => {
            const items = [...(pc.pregunta?.opcionRespuesta?.items || [])].sort(
              (a, b) => a.ordenVisualizacion - b.ordenVisualizacion
            );
            return (
              <div
                key={pc.id}
                className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4"
              >
                <div className="flex items-start gap-3">
                  <span className="bg-blue-900 text-white text-xs font-bold px-2.5 py-1 rounded-md mt-0.5">
                    {idx + 1}
                  </span>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {pc.pregunta?.enunciado}
                    </h2>
                    {pc.pregunta?.descripcion && (
                      <p className="text-sm text-slate-500 mt-1">
                        {pc.pregunta.descripcion}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {items.map((item: any) => {
                    const seleccionado = respuestasBloque[pc.id] === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => seleccionarOpcion(pc.id, item.id)}
                        className={`text-left px-4 py-3 rounded-lg border-2 font-medium transition-all flex items-center gap-3 ${
                          seleccionado
                            ? "border-blue-700 bg-blue-50 text-blue-900 font-bold"
                            : "border-slate-200 hover:border-blue-300 text-slate-700"
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            seleccionado ? "border-blue-700" : "border-slate-400"
                          }`}
                        >
                          {seleccionado && (
                            <span className="w-2 h-2 rounded-full bg-blue-700" />
                          )}
                        </span>
                        {item.descripcion}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Botón Siguiente / Finalizar */}
        <div className="flex justify-end pt-2">
          <button
            onClick={handleEnviarBloque}
            disabled={enviando}
            className="bg-blue-800 hover:bg-blue-900 disabled:bg-blue-400 text-white font-bold py-3 px-8 rounded-xl shadow-lg flex items-center gap-2 transition-colors"
          >
            {enviando
              ? "Guardando..."
              : bloqueActual.numeroBloque === totalBloques
              ? "Finalizar Evaluación"
              : "Siguiente Bloque"}
            {!enviando && <ArrowRight size={18} />}
          </button>
        </div>
      </main>
    </div>
  );
}