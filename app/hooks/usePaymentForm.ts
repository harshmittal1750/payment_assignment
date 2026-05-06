"use client";

import { useCallback, useMemo, useState } from "react";
import type {
  Currency,
  PaymentFormErrors,
  PaymentFormField,
  PaymentFormTouched,
  PaymentFormValues,
} from "@/app/types/payment";
import {
  detectCardType,
  formatCardNumber,
  getCvvLength,
  stripNonDigits,
} from "@/app/utils/card";
import { formatAmountInput } from "../utils/amount";
import { formatExpiry } from "../utils/expiry";
import { validateAll, validateField } from "../utils/validation";

const INITIAL_VALUES: PaymentFormValues = {
  cardholderName: "",
  cardNumber: "",
  expiry: "",
  cvv: "",
  amount: "",
  currency: "INR",
};

interface UsePaymentFormResult {
  values: PaymentFormValues;
  errors: PaymentFormErrors;
  touched: PaymentFormTouched;
  isValid: boolean;
  setField: (field: PaymentFormField, raw: string) => void;
  setCurrency: (currency: Currency) => void;
  blurField: (field: PaymentFormField) => void;
  setAll: (next: PaymentFormValues) => void;
  reset: () => void;
}

function transformValue(
  field: PaymentFormField,
  raw: string,
  prev: PaymentFormValues,
): string {
  switch (field) {
    case "cardNumber":
      return formatCardNumber(raw);
    case "expiry":
      return formatExpiry(raw);
    case "cvv": {
      const type = detectCardType(prev.cardNumber);
      const max = getCvvLength(type);
      return stripNonDigits(raw).slice(0, max);
    }
    case "amount":
      return formatAmountInput(raw);
    case "cardholderName":
      return raw.replace(/\s{2,}/g, " ").slice(0, 50);
    default:
      return raw;
  }
}

export function usePaymentForm(): UsePaymentFormResult {
  const [values, setValues] = useState<PaymentFormValues>(INITIAL_VALUES);
  const [touched, setTouched] = useState<PaymentFormTouched>({});
  const [errors, setErrors] = useState<PaymentFormErrors>({});

  const setField = useCallback(
    (field: PaymentFormField, raw: string) => {
      setValues((prev) => {
        const nextValue = transformValue(field, raw, prev);
        const next: PaymentFormValues = { ...prev, [field]: nextValue };

        setErrors((prevErrors) => {
          const updated: PaymentFormErrors = { ...prevErrors };
          if (touched[field] || prevErrors[field]) {
            updated[field] = validateField(field, next);
          }
          if (field === "cardNumber" && (touched.cvv || prevErrors.cvv)) {
            updated.cvv = validateField("cvv", next);
          }
          return updated;
        });

        return next;
      });
    },
    [touched],
  );

  const setCurrency = useCallback((currency: Currency) => {
    setValues((prev) => ({ ...prev, currency }));
  }, []);

  const blurField = useCallback((field: PaymentFormField) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setValues((prev) => {
      setErrors((prevErrors) => ({
        ...prevErrors,
        [field]: validateField(field, prev),
      }));
      return prev;
    });
  }, []);

  const reset = useCallback(() => {
    setValues(INITIAL_VALUES);
    setTouched({});
    setErrors({});
  }, []);

  const setAll = useCallback((next: PaymentFormValues) => {
    setValues(next);
    setTouched({});
    setErrors({});
  }, []);

  const isValid = useMemo(() => {
    const all = validateAll(values);
    return Object.values(all).every((e) => !e);
  }, [values]);

  return {
    values,
    errors,
    touched,
    isValid,
    setField,
    setCurrency,
    blurField,
    setAll,
    reset,
  };
}
