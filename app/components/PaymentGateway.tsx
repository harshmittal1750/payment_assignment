"use client";

import { useMemo, useState } from "react";

import { AppNav } from "./AppNav";
import { AppFooter } from "./AppFooter";
import { CardPreview } from "./CardPreview";
import { PaymentForm } from "./PaymentForm";
import { StatusScreen } from "./StatusScreen";
import { TestCardsPanel } from "./TestPanelCard";
import { TransactionDetailModal } from "./TransactionDetailModal";
import { TransactionHistory } from "./TransactionHistory";
import { useHydrateStore } from "../hooks/useHydratedStore";
import { usePayment } from "../hooks/usePayment";
import { usePaymentForm } from "../hooks/usePaymentForm";
import { usePaymentStore } from "../store/payment";
import { Transaction } from "../types/payment";
import { parseAmount } from "../utils/amount";
import { downloadReceipt } from "../utils/receipt";
import { TestCard } from "../utils/testCards";

export function PaymentGateway() {
  const hydrated = useHydrateStore();
  const transactions = usePaymentStore((s) => s.transactions);

  const form = usePaymentForm();
  const payment = usePayment();
  const [selected, setSelected] = useState<Transaction | null>(null);

  const showStatus = payment.status !== "idle";
  const activeTransaction = useMemo(
    () => transactions.find((t) => t.id === payment.transactionId),
    [transactions, payment.transactionId],
  );
  const amountForStatus = useMemo(() => {
    if (activeTransaction) return activeTransaction.amount;
    const parsed = parseAmount(form.values.amount);
    return Number.isNaN(parsed) ? 0 : parsed;
  }, [activeTransaction, form.values.amount]);
  const currencyForStatus = activeTransaction?.currency ?? form.values.currency;

  function handleSubmit() {
    void payment.submit(form.values);
  }

  function handleRetry() {
    void payment.retry(form.values);
  }

  function handleStartNew() {
    payment.startNewTransaction();
    form.reset();
  }

  function handleDownloadReceipt() {
    if (!payment.transactionId) return;
    const tx = transactions.find((t) => t.id === payment.transactionId);
    if (!tx) return;
    downloadReceipt(tx);
  }

  function handleUseTestCard(card: TestCard) {
    if (showStatus) return;
    form.setAll({
      cardholderName: card.cardholderName,
      cardNumber: card.number,
      expiry: card.expiry,
      cvv: card.cvv,
      amount: card.amount,
      currency: card.currency,
    });
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <AppNav />

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-5 pb-12 pt-10 sm:px-8 sm:pt-14">
        <header className="flex max-w-3xl flex-col gap-4">
          <span className="eyebrow">A frictionless checkout</span>
          <h1 className="text-4xl leading-[1.05] sm:text-6xl">
            Pay with confidence,
            <br />
            <span className="text-slate">in any currency.</span>
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-slate">
            A simulated payment gateway built end-to-end with Next.js,
            TypeScript and Zustand. No real cards are charged — outcomes are
            randomised, retries are idempotent and history persists locally.
          </p>
        </header>

        <div
          id="payment"
          className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]"
        >
          <section
            aria-labelledby="payment-heading"
            className="flex flex-col gap-6 rounded-card bg-canvas-lifted p-6 shadow-halo-soft sm:p-8"
          >
            <h2 id="payment-heading" className="sr-only">
              Payment details
            </h2>

            <CardPreview
              cardNumber={form.values.cardNumber}
              cardholderName={form.values.cardholderName}
              expiry={form.values.expiry}
            />

            {showStatus ? (
              <StatusScreen
                status={
                  payment.status === "idle" ? "processing" : payment.status
                }
                amount={amountForStatus}
                currency={currencyForStatus}
                attempts={payment.attempts}
                maxAttempts={payment.maxAttempts}
                failureReason={payment.failureReason}
                authCode={payment.authCode}
                errorMessage={payment.errorMessage}
                resuming={payment.resuming}
                onRetry={handleRetry}
                onStartNew={handleStartNew}
                onDownloadReceipt={handleDownloadReceipt}
              />
            ) : (
              <PaymentForm
                values={form.values}
                errors={form.errors}
                isValid={form.isValid}
                isSubmitting={payment.inFlight}
                onSubmit={handleSubmit}
                onFieldChange={(field, value) => {
                  if (field === "currency") return;
                  form.setField(field, value);
                }}
                onCurrencyChange={form.setCurrency}
                onFieldBlur={(field) => form.blurField(field)}
              />
            )}
          </section>

          <aside
            id="history"
            aria-label="History and helpers"
            className="flex flex-col gap-5"
          >
            <div id="test-cards">
              <TestCardsPanel onUseCard={handleUseTestCard} />
            </div>
            {hydrated ? (
              <TransactionHistory
                transactions={transactions}
                onSelect={setSelected}
              />
            ) : (
              <div className="rounded-card border border-dashed border-ink/15 bg-canvas-lifted px-6 py-10 text-center text-sm text-slate">
                Loading history…
              </div>
            )}
          </aside>
        </div>
      </div>

      <AppFooter />

      <TransactionDetailModal
        transaction={selected}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}
