"use client";

import { useEffect } from "react";
import { captureAttributionOnce } from "@/lib/analytics";

export function AnalyticsBootstrap() {
  useEffect(() => {
    captureAttributionOnce();
  }, []);

  return null;
}
