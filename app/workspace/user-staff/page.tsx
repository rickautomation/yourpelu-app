"use client";

import { useRouter } from "next/navigation";
import { RiBriefcase2Line } from "react-icons/ri";
import { MdAttachMoney } from "react-icons/md";

export default function UserStaffPage() {
  const router = useRouter();

  return (
    <div className="px-4 py-2 max-w-4xl mx-auto space-y-4 animate-slideIn text-white">
      <div className="text-center py-2">
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Panel <span className="text-pink-400">Staff</span>
        </h1>
        <p className="text-sm text-gray-300 mt-1">
          Gestioná tus turnos y revisá tus finanzas en el establecimiento.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 w-full">
        {/* Turnos */}
        <button
          onClick={() => router.push("/workspace/user-staff/appointments")}
          className="flex flex-col items-center justify-center p-4 bg-luminiBrandBlue hover:bg-pink-600/10 border border-pink-600/30 hover:border-pink-500 rounded-2xl h-36 transition-all duration-200 shadow-lg group"
        >
          <RiBriefcase2Line className="w-10 h-10 text-pink-400 group-hover:scale-110 transition-transform duration-200" />
          <h2 className="text-base font-semibold text-white mt-2">Turnos</h2>
          <p className="text-xs text-gray-300 text-center mt-1">
            Administrá tus turnos asignados.
          </p>
        </button>

        {/* Finanzas */}
        <button
          onClick={() => router.push("/workspace/user-staff/finance")}
          className="flex flex-col items-center justify-center p-4 bg-luminiBrandBlue hover:bg-pink-600/10 border border-pink-600/30 hover:border-pink-500 rounded-2xl h-36 transition-all duration-200 shadow-lg group"
        >
          <MdAttachMoney className="w-10 h-10 text-pink-400 group-hover:scale-110 transition-transform duration-200" />
          <h2 className="text-base font-semibold text-white mt-2">Finanzas</h2>
          <p className="text-xs text-gray-300 text-center mt-1">
            Consultá tus ingresos y comisiones.
          </p>
        </button>
      </div>
    </div>
  );
}
