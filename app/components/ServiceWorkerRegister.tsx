"use client";

import { useEffect, useState } from "react";
import { FiRefreshCw, FiX } from "react-icons/fi";

function isAllowedPwaHost(hostname: string): boolean {
  if (hostname === "localhost" || hostname === "127.0.0.1") {
    return false;
  }
  if (hostname.startsWith("turnos.") || hostname.startsWith("feed.")) {
    return false;
  }
  return (
    hostname === "yourpelu.com" ||
    hostname === "www.yourpelu.com" ||
    hostname.endsWith(".vercel.app")
  );
}

export function ServiceWorkerRegister() {
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(
    null
  );

  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }

    const hostname = window.location.hostname;

    // En subdominios públicos o desarrollo local, desregistrar cualquier SW previo
    if (!isAllowedPwaHost(hostname)) {
      navigator.serviceWorker
        .getRegistrations()
        .then((registrations) => {
          registrations.forEach((registration) => {
            registration.unregister();
          });
        })
        .catch(() => {});
      return;
    }

    let refreshing = false;

    const handleControllerChange = () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    };

    navigator.serviceWorker.addEventListener(
      "controllerchange",
      handleControllerChange
    );

    navigator.serviceWorker
      .register("/service-worker.js", { scope: "/" })
      .then((registration) => {
        if (registration.waiting && navigator.serviceWorker.controller) {
          setWaitingWorker(registration.waiting);
        }

        registration.addEventListener("updatefound", () => {
          const installingWorker = registration.installing;
          if (!installingWorker) return;

          installingWorker.addEventListener("statechange", () => {
            if (
              installingWorker.state === "installed" &&
              navigator.serviceWorker.controller
            ) {
              setWaitingWorker(installingWorker);
            }
          });
        });
      })
      .catch((err) => {
        console.error("Error registrando Service Worker:", err);
      });

    return () => {
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        handleControllerChange
      );
    };
  }, []);

  const handleUpdate = () => {
    if (!waitingWorker) return;
    waitingWorker.postMessage({ type: "SKIP_WAITING" });
  };

  if (!waitingWorker) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-[calc(0.75rem+env(safe-area-inset-top))] left-3 right-3 z-[65] mx-auto max-w-md animate-fadeIn"
    >
      <div className="flex items-center gap-3 rounded-2xl bg-exposeBrandBlue/95 backdrop-blur-md border border-pink-500/40 px-3.5 py-2.5 shadow-2xl text-white">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold leading-tight">
            Nueva versión <span className="text-pink-400">disponible</span>
          </p>
          <p className="text-xs text-gray-300 mt-0.5">
            Actualizá para aplicar las últimas mejoras.
          </p>
        </div>
        <button
          type="button"
          onClick={handleUpdate}
          className="shrink-0 flex items-center gap-1.5 rounded-xl bg-pink-600 hover:bg-pink-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
        >
          <FiRefreshCw className="w-3.5 h-3.5" />
          <span>Actualizar</span>
        </button>
        <button
          type="button"
          onClick={() => setWaitingWorker(null)}
          aria-label="Cerrar aviso de actualización"
          className="shrink-0 p-1 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <FiX className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
