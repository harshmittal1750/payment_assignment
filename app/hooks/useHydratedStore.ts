"use client";

import { useEffect } from "react";
import { usePaymentStore } from "../store/payment";

export function useHydrateStore(): boolean {
  const hydrated = usePaymentStore((s) => s.hydrated);
  const hydrate = usePaymentStore((s) => s.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return hydrated;
}
