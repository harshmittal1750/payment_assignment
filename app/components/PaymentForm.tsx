"use client";

import { FormEvent } from "react";
import { PaymentFormErrors, PaymentFormValues } from "../types/payment";
import { Field } from "./ui/field";
import { CardInput } from "./CardInput";
import { Button } from "./ui/button";
import { AmountInput } from "./AmountInput";

interface PaymentFormProps {
  values: PaymentFormValues;
  errors: PaymentFormErrors;
  isValid: boolean;
  isSubmitting: boolean;
  onSubmit: () => void;
  onFieldChange: (field: keyof PaymentFormValues, value: string) => void;
  onCurrencyChange: (currency: PaymentFormValues["currency"]) => void;
  onFieldBlur: (field: keyof PaymentFormValues) => void;
}

export function PaymentForm({
  values,
  errors,
  isValid,
  isSubmitting,
  onSubmit,
  onFieldChange,
  onCurrencyChange,
  onFieldBlur,
}: PaymentFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValid || isSubmitting) return;
    onSubmit();
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      autoComplete="on"
      className="flex flex-col gap-5"
    >
      <Field
        label="Cardholder name"
        placeholder="Jane Doe"
        autoComplete="cc-name"
        name="cc-name"
        value={values.cardholderName}
        error={errors.cardholderName}
        onChange={(e) => onFieldChange("cardholderName", e.target.value)}
        onBlur={() => onFieldBlur("cardholderName")}
      />

      <CardInput
        value={values.cardNumber}
        error={errors.cardNumber}
        onChange={(v) => onFieldChange("cardNumber", v)}
        onBlur={() => onFieldBlur("cardNumber")}
      />

      <div className="grid grid-cols-2 gap-3">
        <Field
          label="Expiry (MM/YY)"
          placeholder="MM/YY"
          autoComplete="cc-exp"
          name="cc-exp"
          inputMode="numeric"
          maxLength={5}
          value={values.expiry}
          error={errors.expiry}
          onChange={(e) => onFieldChange("expiry", e.target.value)}
          onBlur={() => onFieldBlur("expiry")}
        />
        <Field
          label="CVV"
          placeholder="123"
          autoComplete="cc-csc"
          name="cc-csc"
          inputMode="numeric"
          maxLength={4}
          value={values.cvv}
          error={errors.cvv}
          onChange={(e) => onFieldChange("cvv", e.target.value)}
          onBlur={() => onFieldBlur("cvv")}
        />
      </div>

      <AmountInput
        amount={values.amount}
        currency={values.currency}
        error={errors.amount}
        onAmountChange={(v) => onFieldChange("amount", v)}
        onCurrencyChange={onCurrencyChange}
        onBlur={() => onFieldBlur("amount")}
      />

      <Button
        type="submit"
        size="lg"
        fullWidth
        loading={isSubmitting}
        disabled={!isValid || isSubmitting}
      >
        {isSubmitting ? "Processing…" : "Pay now"}
      </Button>
    </form>
  );
}
