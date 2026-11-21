"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { KeyRound, UserCheck, AlertCircle, ArrowRight } from "lucide-react";

export default function LoginCandidatoPage() {
  const router = useRouter();
  const [tipoDocumento, setTipoDocumento] = useState("DNI");
  const [nroDocumento, setNroDocumento] = useState("");
  const [claveIngreso, setClaveIngreso] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setCargando(true);

    try {
      const res = await api.post("/auth/candidato", {
        tipoDocumento,
        nroDocumento: nroDocumento.trim(),
        claveIngreso: claveIngreso.trim().toUpperCase(),
      });

      localStorage.setItem("sesionCandidato", JSON.stringify(res.data));
      router.push("/candidato/cuestionario");
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Datos incorrectos o cuestionario no disponible."
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="bg-blue-900 p-8 text-white text-center">
          <div className="w-14 h-14 bg-blue-800 rounded-full flex items-center justify-center mx-auto mb-3 border border-blue-700">
            <UserCheck size={28} />
          </div>
          <h1 className="text-2xl font-bold">Portal del Candidato</h1>
          <p className="text-blue-200 text-sm mt-1">
            Ingresá tus datos para comenzar la evaluación
          </p>
        </div>

        <form onSubmit={handleLogin} className="p-8 space-y-5">
          {error && (
            <div className="p-3 bg-red-100 border border-red-200 text-red-700 rounded-lg text-sm font-semibold flex items-center gap-2">
              <AlertCircle size={18} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-1">
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                Tipo
              </label>
              <select
                value={tipoDocumento}
                onChange={(e) => setTipoDocumento(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-slate-900 font-semibold bg-white outline-none focus:border-blue-600"
              >
                <option value="DNI">DNI</option>
                <option value="PAS">PAS</option>
                <option value="LC">LC</option>
                <option value="LE">LE</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                Nro. Documento
              </label>
              <input
                type="text"
                required
                value={nroDocumento}
                onChange={(e) => setNroDocumento(e.target.value)}
                placeholder="Ej: 33000111"
                className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-slate-900 outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
              Clave de Ingreso
            </label>
            <div className="relative">
              <KeyRound
                size={18}
                className="absolute left-3 top-3 text-slate-400"
              />
              <input
                type="text"
                required
                value={claveIngreso}
                onChange={(e) => setClaveIngreso(e.target.value.toUpperCase())}
                placeholder="Ej: 8X4K2P9M"
                className="w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg text-slate-900 font-mono uppercase tracking-widest outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={cargando}
            className="w-full bg-blue-800 hover:bg-blue-900 disabled:bg-blue-400 text-white font-bold py-3 rounded-lg shadow-md flex items-center justify-center gap-2 transition-colors"
          >
            {cargando ? "Verificando..." : "Ingresar al Cuestionario"}
            {!cargando && <ArrowRight size={18} />}
          </button>
        </form>
      </div>
    </div>
  );
}