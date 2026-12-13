"use client";

import Link from "next/link";
import { FiLock, FiArrowLeft } from "react-icons/fi";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-brandBlue text-white px-4">
      <div className="max-w-md w-full bg-luminiBrandBlue border border-pink-600/30 rounded-2xl p-6 text-center shadow-lg space-y-4 animate-fadeIn">
        <div className="mx-auto w-14 h-14 rounded-full bg-pink-600/15 border border-pink-500/40 flex items-center justify-center text-pink-400">
          <FiLock className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">
          Acceso <span className="text-pink-400">restringido</span>
        </h1>
        <p className="text-sm text-gray-300">
          No tenés permisos para ver esta sección con tu rol actual.
        </p>
        <div className="flex flex-col sm:flex-row gap-2 pt-2">
          <Link
            href="/workspace"
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-sm font-semibold transition-colors"
          >
            <FiArrowLeft className="w-4 h-4" />
            Volver al inicio
          </Link>
          <Link
            href="/login"
            className="flex-1 inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-exposeBrandBlue hover:bg-pink-600/10 border border-pink-600/30 text-white text-sm font-semibold transition-colors"
          >
            Iniciar sesión
          </Link>
        </div>
      </div>
    </div>
  );
}
