"use client";

import { useState } from "react";
import Image from "next/image";
import {
  IoClose,
  IoDownloadOutline,
  IoShareOutline,
  IoAddCircleOutline,
  IoCheckmarkCircleOutline,
} from "react-icons/io5";
import { usePwaInstall } from "@/app/hooks/usePwaInstall";

interface IosInstallModalProps {
  onClose: () => void;
}

export function IosInstallModal({ onClose }: IosInstallModalProps) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ios-install-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-exposeBrandBlue border border-pink-500/40 p-5 text-white shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <Image
              src="/icons/icon-maskable-192.png"
              alt="YourPelu"
              width={44}
              height={44}
              className="rounded-xl border border-pink-500/30 shrink-0"
            />
            <div>
              <h2
                id="ios-install-title"
                className="text-base font-bold text-white leading-tight"
              >
                Instalá <span className="text-pink-400">YourPelu</span> en iPhone
              </h2>
              <p className="text-xs text-gray-300 mt-0.5">
                Usala en pantalla completa como una app
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar instrucciones"
            className="p-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <IoClose className="w-5 h-5" />
          </button>
        </div>

        <ol className="space-y-3 text-sm text-gray-200">
          <li className="flex items-start gap-3 bg-darkBrandBlue/60 border border-pink-600/20 rounded-xl p-3">
            <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-pink-600/20 text-pink-400 shrink-0">
              <IoShareOutline className="w-4 h-4" />
            </span>
            <span>
              Tocá el botón <strong className="text-white">Compartir</strong> en
              la barra inferior de Safari.
            </span>
          </li>
          <li className="flex items-start gap-3 bg-darkBrandBlue/60 border border-pink-600/20 rounded-xl p-3">
            <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-pink-600/20 text-pink-400 shrink-0">
              <IoAddCircleOutline className="w-4 h-4" />
            </span>
            <span>
              Deslizá y elegí{" "}
              <strong className="text-white">
                Agregar a pantalla de inicio
              </strong>
              .
            </span>
          </li>
          <li className="flex items-start gap-3 bg-darkBrandBlue/60 border border-pink-600/20 rounded-xl p-3">
            <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-pink-600/20 text-pink-400 shrink-0">
              <IoCheckmarkCircleOutline className="w-4 h-4" />
            </span>
            <span>
              Confirmá tocando <strong className="text-white">Agregar</strong>{" "}
              arriba a la derecha.
            </span>
          </li>
        </ol>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 px-4 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-semibold text-sm transition-colors shadow-lg shadow-pink-600/20"
        >
          Entendido
        </button>
      </div>
    </div>
  );
}

interface PwaInstallPromptProps {
  /** Ajusta la posición inferior cuando existe BottomNavWorkspace */
  aboveBottomNav?: boolean;
}

export function PwaInstallPrompt({
  aboveBottomNav = false,
}: PwaInstallPromptProps) {
  const {
    isIos,
    canInstallNatively,
    shouldShowBanner,
    promptInstall,
    dismissBanner,
  } = usePwaInstall();

  const [showIosGuide, setShowIosGuide] = useState(false);

  const handleInstallClick = async () => {
    if (canInstallNatively) {
      await promptInstall();
      return;
    }
    if (isIos) {
      setShowIosGuide(true);
    }
  };

  if (!shouldShowBanner && !showIosGuide) {
    return null;
  }

  return (
    <>
      {shouldShowBanner && (
        <div
          className={`fixed left-3 right-3 z-40 mx-auto max-w-md animate-fadeIn ${
            aboveBottomNav
              ? "bottom-[calc(4.75rem+env(safe-area-inset-bottom))]"
              : "bottom-[calc(1rem+env(safe-area-inset-bottom))]"
          }`}
        >
          <div className="flex items-center gap-3 rounded-2xl bg-exposeBrandBlue/95 backdrop-blur-md border border-pink-500/40 p-3 shadow-2xl">
            <Image
              src="/icons/icon-maskable-192.png"
              alt="YourPelu"
              width={44}
              height={44}
              className="rounded-xl border border-pink-500/30 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-white leading-tight truncate">
                Instalá <span className="text-pink-400">YourPelu</span>
              </p>
              <p className="text-xs text-gray-300 leading-snug mt-0.5">
                Acceso rápido en pantalla completa desde tu inicio.
              </p>
            </div>
            <button
              type="button"
              onClick={handleInstallClick}
              className="shrink-0 flex items-center gap-1.5 rounded-xl bg-pink-600 hover:bg-pink-500 px-3 py-2 text-xs font-semibold text-white transition-colors shadow-md shadow-pink-600/25"
            >
              <IoDownloadOutline className="w-4 h-4" />
              <span>{isIos && !canInstallNatively ? "Cómo" : "Instalar"}</span>
            </button>
            <button
              type="button"
              onClick={dismissBanner}
              aria-label="Ocultar aviso de instalación"
              className="shrink-0 p-1 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <IoClose className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {showIosGuide && (
        <IosInstallModal onClose={() => setShowIosGuide(false)} />
      )}
    </>
  );
}
