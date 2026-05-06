import { Transaction } from "../types/payment";
import { formatAmount, formatTimestamp } from "./format";

const BRAND_LABEL: Record<Transaction["cardType"], string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "American Express",
  unknown: "Card",
};

const STATUS_LABEL: Record<Transaction["status"], string> = {
  idle: "Idle",
  processing: "Processing",
  success: "Success",
  failed: "Failed",
  timeout: "Timeout",
};

export function buildReceiptHtml(tx: Transaction): string {
  const escape = htmlEscape;
  const issuedAt = formatTimestamp(tx.updatedAt || tx.createdAt);
  const amount = formatAmount(tx.amount, tx.currency);
  const brand = BRAND_LABEL[tx.cardType];
  const status = STATUS_LABEL[tx.status];

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Receipt — ${escape(tx.id)}</title>
<style>
  :root {
    --canvas: #f3f0ee;
    --canvas-lifted: #fcfbfa;
    --ink: #141413;
    --slate: #696969;
    --line: rgba(20, 20, 19, 0.12);
    --signal: #cf4500;
    --light-signal: #f37338;
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body {
    background: var(--canvas);
    color: var(--ink);
    font-family: "Sofia Sans", "MarkForMC", system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
    font-weight: 450;
    -webkit-font-smoothing: antialiased;
  }
  main {
    max-width: 640px;
    margin: 48px auto;
    background: var(--canvas-lifted);
    border-radius: 40px;
    padding: 48px;
    box-shadow: rgba(0,0,0,0.08) 0 24px 48px 0;
  }
  header { display: flex; align-items: center; justify-content: space-between; gap: 24px; margin-bottom: 36px; }
  .brand { display: flex; align-items: center; gap: 12px; }
  .brand-mark { position: relative; width: 48px; height: 28px; }
  .brand-mark span { position: absolute; top: 0; width: 28px; height: 28px; border-radius: 999px; }
  .brand-mark .a { left: 0; background: var(--ink); }
  .brand-mark .b { left: 20px; background: var(--light-signal); mix-blend-mode: multiply; }
  .brand-name { font-weight: 600; letter-spacing: -0.02em; font-size: 16px; }
  .eyebrow {
    display: inline-flex; align-items: center; gap: 8px;
    font-size: 11px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase;
    color: var(--slate);
  }
  .eyebrow::before { content: ""; width: 6px; height: 6px; border-radius: 999px; background: var(--light-signal); }
  h1 { font-weight: 500; letter-spacing: -0.02em; font-size: 28px; line-height: 1.1; margin: 16px 0 0; }
  .amount { font-size: 56px; font-weight: 500; letter-spacing: -0.03em; line-height: 1; margin: 16px 0 4px; }
  .amount-sub { color: var(--slate); font-size: 14px; }
  .status {
    display: inline-flex; align-items: center; gap: 8px;
    border-radius: 999px; padding: 6px 14px;
    font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase;
    background: var(--ink); color: var(--canvas);
  }
  .status.failed { background: rgba(207, 69, 0, 0.12); color: var(--signal); }
  .status.timeout { background: rgba(154, 58, 10, 0.12); color: #9a3a0a; }
  dl { margin: 32px 0 0; padding: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 16px 24px; }
  .row { display: flex; flex-direction: column; gap: 4px; padding: 12px 0; border-top: 1px solid var(--line); }
  .row:nth-child(-n+2) { border-top: 0; padding-top: 0; }
  dt { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--slate); }
  dd { margin: 0; font-size: 15px; color: var(--ink); }
  .mono { font-family: "Geist Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
  footer { margin-top: 36px; padding-top: 20px; border-top: 1px solid var(--line); font-size: 12px; color: var(--slate); display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
  .actions { margin: 16px auto 0; max-width: 640px; padding: 0 16px; display: flex; gap: 12px; justify-content: center; }
  .btn {
    appearance: none; cursor: pointer;
    background: var(--ink); color: var(--canvas);
    border: 1.5px solid var(--ink); border-radius: 20px;
    padding: 8px 24px; font-size: 14px; font-weight: 500; letter-spacing: -0.02em;
    font-family: inherit;
  }
  .btn.secondary { background: var(--canvas-lifted); color: var(--ink); }
  @media print {
    body { background: #fff; }
    main { box-shadow: none; margin: 0 auto; }
    .actions { display: none; }
  }
</style>
</head>
<body>
  <div class="actions">
    <button class="btn" onclick="window.print()">Save as PDF</button>
    <button class="btn secondary" onclick="window.close()">Close</button>
  </div>
  <main>
    <header>
      <div class="brand">
        <span class="brand-mark" aria-hidden="true">
          <span class="a"></span><span class="b"></span>
        </span>
        <span class="brand-name">Pay</span>
      </div>
      <span class="status ${escape(tx.status)}">${escape(status)}</span>
    </header>
    <span class="eyebrow">Payment receipt</span>
    <h1>${escape(tx.cardholderName)}</h1>
    <div class="amount">${escape(amount)}</div>
    <div class="amount-sub">${escape(brand)} ending •••• ${escape(tx.cardLast4 || "----")}</div>
    <dl>
      <div class="row">
        <dt>Transaction ID</dt>
        <dd class="mono">${escape(tx.id)}</dd>
      </div>
      <div class="row">
        <dt>Issued</dt>
        <dd>${escape(issuedAt)}</dd>
      </div>
      <div class="row">
        <dt>Created</dt>
        <dd>${escape(formatTimestamp(tx.createdAt))}</dd>
      </div>
      <div class="row">
        <dt>Attempts</dt>
        <dd>${escape(String(tx.attempts))}</dd>
      </div>
      ${tx.authCode ? `<div class="row"><dt>Authorisation code</dt><dd class="mono">${escape(tx.authCode)}</dd></div>` : ""}
      ${tx.failureReason ? `<div class="row"><dt>Reason</dt><dd>${escape(tx.failureReason)}</dd></div>` : ""}
    </dl>
    <footer>
      <span>Sandbox · Not a real gateway</span>
      <span>Generated ${escape(new Date().toLocaleString())}</span>
    </footer>
  </main>
</body>
</html>`;
}

function htmlEscape(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function downloadReceipt(tx: Transaction): void {
  if (typeof window === "undefined") return;
  const html = buildReceiptHtml(tx);
  const opened = window.open("", "_blank", "noopener,noreferrer");
  if (opened) {
    opened.document.open();
    opened.document.write(html);
    opened.document.close();
    opened.focus();
    return;
  }
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `receipt-${tx.id}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
