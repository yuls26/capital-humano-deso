"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Users, ClipboardCheck, Briefcase, Trophy } from "lucide-react";

export default function DashboardInicio() {
  const [usuario, setUsuario] = useState<any>(null);

  useEffect(() => {
    const userStr = localStorage.getItem("usuario");
    if (userStr) setUsuario(JSON.parse(userStr));
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
        <h2 className="text-3xl font-bold text-blue-900 mb-2">
          ¡Hola, {usuario?.username || "Consultor"}! 👋
        </h2>
        <p className="text-slate-600 text-lg">
          Bienvenido al Backoffice de Gestión de Recursos Humanos.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link
          href="/dashboard/maestros"
          className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-blue-600 hover:shadow-md transition-all flex items-start gap-4"
        >
          <div className="p-3 bg-blue-50 text-blue-700 rounded-lg">
            <Briefcase size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">Datos Maestros</h3>
            <p className="text-slate-500 text-sm mt-1">
              Gestioná puestos, competencias, factores y preguntas.
            </p>
          </div>
        </Link>

        <Link
          href="/dashboard/candidatos"
          className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-emerald-600 hover:shadow-md transition-all flex items-start gap-4"
        >
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
            <Users size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">Candidatos</h3>
            <p className="text-slate-500 text-sm mt-1">
              Cargá candidatos manualmente o importalos por CSV.
            </p>
          </div>
        </Link>

        <Link
          href="/dashboard/evaluaciones"
          className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-purple-600 hover:shadow-md transition-all flex items-start gap-4"
        >
          <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
            <ClipboardCheck size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">Evaluaciones</h3>
            <p className="text-slate-500 text-sm mt-1">
              Generá cuestionarios y obtené las claves de ingreso.
            </p>
          </div>
        </Link>

        <Link
          href="/dashboard/reportes"
          className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-amber-500 hover:shadow-md transition-all flex items-start gap-4"
        >
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
            <Trophy size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">Reportes</h3>
            <p className="text-slate-500 text-sm mt-1">
              Consultá el Orden de Mérito, seguimiento y auditoría.
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
}