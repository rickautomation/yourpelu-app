"use client";

import {
  useFeatureFlagEnabled,
  useFeatureFlagVariantKey,
} from "posthog-js/react";

export function useFeatureFlag(flagKey: string, defaultValue = false): boolean {
  const enabled = useFeatureFlagEnabled(flagKey);
  return enabled ?? defaultValue;
}

export function useFeatureFlagVariant(
  flagKey: string,
): string | boolean | undefined {
  return useFeatureFlagVariantKey(flagKey);
}
