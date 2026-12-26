"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Checks from time to time whether the teacher started a class. */
export function WaitForClass() {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 8000);
    return () => clearInterval(timer);
  }, [router]);
  return null;
}
