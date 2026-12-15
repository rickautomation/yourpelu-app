"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { POSTHOG_EVENTS, trackEvent } from "@/app/lib/analytics";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

interface NavigatorWithStandalone extends Navigator {
  standalone?: boolean;
}

const DISMISS_STORAGE_KEY = "yourpelu:pwa-install-dismissed-at";
const DISMISS_EVENT = "yourpelu:pwa-install-dismissed";
const DISMISS_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 días

function subscribeNoop(): () => void {
  return () => {};
}

function checkIsStandalone(): boolean {
  if (typeof window === "undefined") return true;
  const mediaStandalone = window.matchMedia("(display-mode: standalone)").matches;
  const iosStandalone = Boolean(
    (window.navigator as NavigatorWithStandalone).standalone
  );
  return mediaStandalone || iosStandalone;
}

function subscribeStandalone(callback: () => void): () => void {
  const mediaQuery = window.matchMedia("(display-mode: standalone)");
  mediaQuery.addEventListener("change", callback);
  window.addEventListener("appinstalled", callback);
  return () => {
    mediaQuery.removeEventListener("change", callback);
    window.removeEventListener("appinstalled", callback);
  };
}

function checkIsIos(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  const isIosDevice = /iphone|ipad|ipod/i.test(ua);
  const isIpadOs =
    window.navigator.platform === "MacIntel" &&
    window.navigator.maxTouchPoints > 1;
  return isIosDevice || isIpadOs;
}

function checkIsDismissed(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = window.localStorage.getItem(DISMISS_STORAGE_KEY);
    if (!raw) return false;
    const dismissedAt = Number(raw);
    if (Number.isNaN(dismissedAt)) return false;
    return Date.now() - dismissedAt < DISMISS_TTL_MS;
  } catch {
    return false;
  }
}

function subscribeDismiss(callback: () => void): () => void {
  window.addEventListener(DISMISS_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(DISMISS_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installedNow, setInstalledNow] = useState(false);

  const mediaStandalone = useSyncExternalStore(
    subscribeStandalone,
    checkIsStandalone,
    () => true
  );
  const isIos = useSyncExternalStore(subscribeNoop, checkIsIos, () => false);
  const isDismissed = useSyncExternalStore(
    subscribeDismiss,
    checkIsDismissed,
    () => true
  );

  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
      trackEvent(POSTHOG_EVENTS.PWA_INSTALL_PROMPT_AVAILABLE, {
        platform: "chromium",
      });
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setInstalledNow(true);
      trackEvent(POSTHOG_EVENTS.PWA_INSTALLED);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const promptInstall = useCallback(async (): Promise<
    "accepted" | "dismissed" | "unavailable"
  > => {
    if (!deferredPrompt) return "unavailable";
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    trackEvent(POSTHOG_EVENTS.PWA_INSTALL_PROMPT_RESULT, { outcome });
    if (outcome === "accepted") {
      setInstalledNow(true);
    }
    return outcome;
  }, [deferredPrompt]);

  const dismissBanner = useCallback(() => {
    trackEvent(POSTHOG_EVENTS.PWA_INSTALL_BANNER_DISMISSED, {
      is_ios: isIos,
    });
    try {
      window.localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
    } catch {
      // Ignorar si storage no está disponible
    }
    window.dispatchEvent(new Event(DISMISS_EVENT));
  }, [isIos]);

  const isStandalone = mediaStandalone || installedNow;
  const canInstallNatively = Boolean(deferredPrompt);
  const canOfferInstall = !isStandalone && (canInstallNatively || isIos);
  const shouldShowBanner = canOfferInstall && !isDismissed;

  return {
    isStandalone,
    isIos,
    canInstallNatively,
    canOfferInstall,
    shouldShowBanner,
    promptInstall,
    dismissBanner,
  };
}
