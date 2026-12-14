"use client";

import Image from "next/image";
import Link from "next/link";
import { FiRefreshCw, FiWifiOff, FiHome } from "react-icons/fi";

export default function OfflinePage() {
  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center bg-darkBrandBlue text-white px-4 py-8 pt-[calc(2rem+env(safe-area-inset-top))] pb-[calc(2rem+env(safe-area-inset-bottom))]">
      <div className="w-full max-w-md rounded-2xl bg-luminiBrandBlue border border-pink-600/30 p-6 sm:p-8 shadow-2xl text-center space-y-5 animate-fadeIn">
        <div className="flex justify-center">
          <Image
            src="/yourpelu-logo.png"
            alt="YourPelu"
            width={140}
            height={52}
            className="h-12 w-auto"
          />
        </div>

        <div className="mx-auto w-14 h-14 rounded-2xl bg-pink-600/15 border border-pink-500/30 flex items-center justify-center text-pink-400">
          <FiWifiOff className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Sin <span className="text-pink-400">conexión</span>
          </h1>
          <p className="text-sm text-gray-300 leading-relaxed">
            No pudimos conectar con el servidor. Verificá tu red Wi-Fi o datos
            móviles e intentá nuevamente.
          </p>
        </div>

        <div className="flex flex-col gap-3 pt-1">
          <button
            type="button"
            onClick={handleRetry}
            className="w-full py-3 px-4 rounded-xl font-semibold text-sm bg-pink-600 hover:bg-pink-500 text-white transition-colors flex items-center justify-center gap-2 shadow-lg shadow-pink-600/25"
          >
            <FiRefreshCw className="w-4 h-4" />
            <span>Reintentar</span>
          </button>

          <Link
            href="/workspace"
            className="w-full py-3 px-4 rounded-xl font-semibold text-sm bg-darkBrandBlue/70 hover:bg-pink-600/15 border border-pink-600/30 text-pink-300 hover:text-white transition-colors flex items-center justify-center gap-2"
          >
            <FiHome className="w-4 h-4" />
            <span>Ir al inicio</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
