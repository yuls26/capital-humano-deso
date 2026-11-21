"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";
import { Building2, UserCircle, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [isConsultor, setIsConsultor] = useState(true);
  const [error, setError] = useState("");

  // Estados Consultor
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // Estados Candidato
  const [tipoDocumento, setTipoDocumento] = useState("DNI");
  const [nroDocumento, setNroDocumento] = useState("");
  const [claveIngreso, setClaveIngreso] = useState("");

  const handleLoginConsultor = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const res = await api.post("/auth/consultor", {
        username: username.trim(),
        password,
      });
      localStorage.setItem("usuario", JSON.stringify({ ...res.data, isConsultor: true }));
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Usuario o contraseña incorrectos");
    }
  };

  const handleLoginCandidato = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const res = await api.post("/auth/candidato", {
        tipoDocumento,
        nroDocumento: nroDocumento.trim(),
        claveIngreso: claveIngreso.trim().toUpperCase(),
      });
      localStorage.setItem("sesionCandidato", JSON.stringify(res.data));
      router.push("/candidato/cuestionario");
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Datos incorrectos o cuestionario no disponible");
    }
  };

  const inputClass =
    "w-full px-4 py-2.5 border border-slate-300 rounded-lg bg-white text-slate-900 font-medium placeholder:text-slate-400 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none transition-all";
  const labelClass = "block text-sm font-bold text-slate-800 mb-1";

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white max-w-md w-full rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        
        {/* Cabecera / Pestañas */}
        <div className="flex text-center font-bold text-slate-600 bg-slate-200">
          <button
            type="button"
            onClick={() => { setIsConsultor(true); setError(""); }}
            className={`flex-1 py-4 flex flex-col items-center gap-1.5 transition-colors ${
              isConsultor
                ? "bg-blue-900 text-white shadow-sm"
                : "hover:bg-slate-300 text-slate-700"
            }`}
          >
            <Building2 size={22} />
            Consultor HR
          </button>
          <button
            type="button"
            onClick={() => { setIsConsultor(false); setError(""); }}
            className={`flex-1 py-4 flex flex-col items-center gap-1.5 transition-colors ${
              !isConsultor
                ? "bg-blue-900 text-white shadow-sm"
                : "hover:bg-slate-300 text-slate-700"
            }`}
          >
            <UserCircle size={22} />
            Candidato
          </button>
        </div>

        {/* Cuerpo del Formulario */}
        <div className="p-8">
          <h2 className="text-2xl font-bold text-blue-900 mb-6 text-center">
            {isConsultor ? "Acceso al Backoffice" : "Portal de Evaluación"}
          </h2>

          {error && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center gap-2 text-sm font-semibold">
              <AlertCircle size={18} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {isConsultor ? (
            <form onSubmit={handleLoginConsultor} className="space-y-4">
              <div>
                <label className={labelClass}>Usuario</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className={inputClass}
                  placeholder="Ej: ADMIN"
                />
              </div>
              <div>
                <label className={labelClass}>Contraseña</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClass}
                  placeholder="Ej: ••••••••"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-blue-900 text-white font-bold py-3 rounded-lg hover:bg-blue-800 transition-colors shadow-md mt-2"
              >
                Ingresar como Consultor
              </button>
            </form>
          ) : (
            <form onSubmit={handleLoginCandidato} className="space-y-4">
              <div className="flex gap-3">
                <div className="w-1/3">
                  <label className={labelClass}>Tipo</label>
                  <select
                    value={tipoDocumento}
                    onChange={(e) => setTipoDocumento(e.target.value)}
                    className={inputClass}
                  >
                    <option value="DNI">DNI</option>
                    <option value="PAS">PAS</option>
                    <option value="LC">LC</option>
                    <option value="LE">LE</option>
                  </select>
                </div>
                <div className="w-2/3">
                  <label className={labelClass}>Nro. Documento</label>
                  <input
                    type="text"
                    required
                    value={nroDocumento}
                    onChange={(e) => setNroDocumento(e.target.value)}
                    className={inputClass}
                    placeholder="Ej: 42555666 (sin puntos)"
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Clave de Ingreso</label>
                <input
                  type="text"
                  required
                  maxLength={8}
                  value={claveIngreso}
                  onChange={(e) => setClaveIngreso(e.target.value.toUpperCase())}
                  className={`${inputClass} font-mono tracking-widest uppercase`}
                  placeholder="Ej: BDDPDT3E"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-blue-900 text-white font-bold py-3 rounded-lg hover:bg-blue-800 transition-colors shadow-md mt-2"
              >
                Iniciar Cuestionario
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}