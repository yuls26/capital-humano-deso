"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { 
  Building2, Users, ClipboardCheck, 
  Settings, LogOut, BarChart3, Trophy 
} from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [usuario, setUsuario] = useState<any>(null);

  useEffect(() => {
    const userStr = localStorage.getItem("usuario");
    if (!userStr) {
      router.push("/");
    } else {
      setUsuario(JSON.parse(userStr));
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("usuario");
    router.push("/");
  };

  const menuItems = [
    { name: "Inicio", path: "/dashboard", icon: <BarChart3 size={20} /> },
    { name: "Datos Maestros", path: "/dashboard/maestros", icon: <Settings size={20} /> },
    { name: "Candidatos", path: "/dashboard/candidatos", icon: <Users size={20} /> },
    { name: "Evaluaciones", path: "/dashboard/evaluaciones", icon: <ClipboardCheck size={20} /> },
    { name: "Reportes", path: "/dashboard/reportes", icon: <Trophy size={20} /> },
  ];

  return (
    <div className={`min-h-screen bg-slate-50 flex transition-opacity ${usuario ? "opacity-100" : "opacity-0"}`}>
      {/* Menú Lateral Fijo */}
      <aside className="w-64 h-screen sticky top-0 shrink-0 bg-slate-900 text-slate-300 flex flex-col">
        <div className="p-6">
          <div className="flex items-center gap-3 text-white mb-2">
            <Building2 size={28} className="text-blue-500" />
            <span className="text-xl font-bold tracking-wide">Capit@l Humano</span>
          </div>
          <p className="text-sm text-slate-500 px-1">Consultor Principal</p>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = pathname === item.path;
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive 
                    ? "bg-blue-600 text-white shadow-md" 
                    : "hover:bg-slate-800 hover:text-white"
                }`}
              >
                {item.icon}
                <span className="font-medium">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full rounded-lg hover:bg-slate-800 hover:text-red-400 transition-colors"
          >
            <LogOut size={20} />
            <span className="font-medium">Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Área Principal de Contenido */}
      <main className="flex-1 min-w-0">
        <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center sticky top-0 z-10">
          <h1 className="text-2xl font-semibold text-slate-800">
            {menuItems.find((m) => m.path === pathname)?.name || "Panel de Control"}
          </h1>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
              {usuario?.username?.charAt(0) || ""}
            </div>
            <span className="font-medium text-slate-700">{usuario?.username || ""}</span>
          </div>
        </header>
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
}