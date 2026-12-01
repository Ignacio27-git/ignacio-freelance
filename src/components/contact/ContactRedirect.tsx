"use client";

import { useEffect } from "react";
import { scheduleRedirectAfterLoad } from "@/components/contact/schedule-redirect";

export function ContactRedirect({
  target,
  delayMs,
}: {
  target: string;
  delayMs?: number;
}) {
  useEffect(
    () => scheduleRedirectAfterLoad({ target, delayMs }),
    [target, delayMs],
  );
  return null;
}
