"use client";

import { useEffect } from "react";
import { FaExclamationTriangle, FaRedo } from "react-icons/fa";
import { captureException } from "@/app/lib/analytics";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    captureException(error, {
      error_digest: error.digest,
      boundary: "app_error",
    });
  }, [error]);

  return (
    <div className="min-h-screen bg-brandBlue text-white flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-luminiBrandBlue border border-pink-600/30 rounded-2xl shadow-lg p-6 text-center space-y-4 animate-fadeIn">
        <div className="w-14 h-14 rounded-2xl bg-pink-600/10 border border-pink-500/40 text-pink-400 flex items-center justify-center mx-auto">
          <FaExclamationTriangle className="text-2xl" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">
          Ocurrió un <span className="text-pink-400">error</span>
        </h1>
        <p className="text-sm text-gray-300 leading-relaxed">
          Tuvimos un problema inesperado al cargar esta pantalla. El error ya
          fue reportado automáticamente.
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="w-full py-3 px-4 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
        >
          <FaRedo className="text-xs" />
          <span>Reintentar</span>
        </button>
      </div>
    </div>
  );
}
