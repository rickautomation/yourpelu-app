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
} as const;

export type PostHogEventName =
  (typeof POSTHOG_EVENTS)[keyof typeof POSTHOG_EVENTS];

export type AnalyticsProperties = Record<
  string,
  string | number | boolean | null | undefined
>;

let isInitialized = false;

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
