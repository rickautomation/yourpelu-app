"use client";

import { useSyncExternalStore } from "react";
import { FiWifiOff } from "react-icons/fi";

function subscribeOnlineStatus(callback: () => void): () => void {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getOnlineSnapshot(): boolean {
  if (typeof navigator === "undefined") return true;
  return navigator.onLine;
}

export function NetworkStatusBanner() {
  const isOnline = useSyncExternalStore(
    subscribeOnlineStatus,
    getOnlineSnapshot,
    () => true
  );

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-0 left-0 right-0 z-[70] bg-pink-600 text-white text-xs font-medium px-4 pb-2 pt-[calc(0.5rem+env(safe-area-inset-top))] shadow-lg flex items-center justify-center gap-2 animate-fadeIn"
    >
      <FiWifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Sin conexión a internet. Algunas funciones no están disponibles.</span>
    </div>
  );
}
