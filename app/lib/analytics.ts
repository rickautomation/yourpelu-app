"use client";

import posthog from "posthog-js";

export const POSTHOG_EVENTS = {
  USER_LOGGED_IN: "user_logged_in",
  USER_REGISTERED: "user_registered",
  USER_LOGGED_OUT: "user_logged_out",
  APPOINTMENT_DECIDED: "appointment_decided",
  PUBLIC_BOOKING_CREATED: "public_booking_created",
  OFFERING_CREATED: "offering_created",
  PRODUCT_SALE_CREATED: "product_sale_created",
  ESTABLISHMENT_SELECTED: "establishment_selected",
  SETUP_STEP_VIEWED: "setup_step_viewed",
  SETUP_STEP_COMPLETED: "setup_step_completed",
  SETUP_COMPLETED: "setup_completed",
  PWA_INSTALL_PROMPT_AVAILABLE: "pwa_install_prompt_available",
  PWA_INSTALL_PROMPT_RESULT: "pwa_install_prompt_result",
  PWA_INSTALLED: "pwa_installed",
  PWA_INSTALL_BANNER_DISMISSED: "pwa_install_banner_dismissed",
} as const;

export type PostHogEventName =
  (typeof POSTHOG_EVENTS)[keyof typeof POSTHOG_EVENTS];

export type AnalyticsProperties = Record<
  string,
  string | number | boolean | null | undefined
>;

interface NavigatorWithStandalone extends Navigator {
  standalone?: boolean;
}

let isInitialized = false;

function detectPwaDisplayMode(): "standalone" | "browser" {
  if (typeof window === "undefined") return "browser";
  const mediaStandalone = window.matchMedia(
    "(display-mode: standalone)",
  ).matches;
  const iosStandalone = Boolean(
    (window.navigator as NavigatorWithStandalone).standalone,
  );
  return mediaStandalone || iosStandalone ? "standalone" : "browser";
}

export function initPostHog(): boolean {
  if (typeof window === "undefined") return false;
  if (isInitialized) return true;

  const apiKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!apiKey) return false;

  const apiHost = process.env.NEXT_PUBLIC_POSTHOG_HOST || "/ingest";

  posthog.init(apiKey, {
    api_host: apiHost,
    ui_host: "https://us.posthog.com",
    person_profiles: "identified_only",
    capture_pageview: false,
    capture_pageleave: true,
    autocapture: false,
    capture_exceptions: true,
    disable_session_recording: false,
    session_recording: {
      maskAllInputs: true,
      maskTextSelector: "[data-ph-mask]",
    },
  });

  posthog.register({
    pwa_display_mode: detectPwaDisplayMode(),
  });

  isInitialized = true;
  return true;
}

export function isPostHogReady(): boolean {
  return initPostHog();
}

export function trackEvent(
  eventName: PostHogEventName,
  properties?: AnalyticsProperties,
): void {
  if (!isPostHogReady()) return;
  posthog.capture(eventName, properties);
}

export function captureException(
  error: unknown,
  properties?: AnalyticsProperties,
): void {
  if (!isPostHogReady()) return;
  posthog.captureException(error, properties);
}

export function isFeatureEnabled(flagKey: string): boolean {
  if (!isPostHogReady()) return false;
  return Boolean(posthog.isFeatureEnabled(flagKey));
}

export function identifyUser(user: {
  id: string;
  email: string;
  name: string;
  lastname: string;
  rol: string;
}): void {
  if (!isPostHogReady()) return;

  posthog.identify(user.id, {
    email: user.email,
    name: `${user.name} ${user.lastname}`.trim(),
    role: user.rol,
  });

  posthog.register({
    user_role: user.rol,
  });
}

export function setEstablishmentContext(establishment: {
  id: string;
  name: string;
  slug: string;
  bookingEnabled: boolean;
}): void {
  if (!isPostHogReady()) return;

  posthog.group("establishment", establishment.id, {
    name: establishment.name,
    slug: establishment.slug,
    booking_enabled: establishment.bookingEnabled,
  });

  posthog.register({
    establishment_id: establishment.id,
    establishment_slug: establishment.slug,
  });
}

export function resetAnalytics(): void {
  if (!isPostHogReady()) return;
  posthog.reset();
}
