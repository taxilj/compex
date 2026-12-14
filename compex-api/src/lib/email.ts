import nodemailer from "nodemailer";
import { env } from "../config/env.js";
import { prisma } from "./prisma.js";

interface EmailOptions {
  to: string;
  replyTo?: string;
  subject: string;
  html: string;
  text?: string;
  attachments?: Array<{ filename: string; content: Buffer; contentType: string }>;
  // Used only by the isolated test provider. Never log this value.
  testActionUrl?: string;
  // Forwarded to Resend so retries of one logical email are delivered once.
  idempotencyKey?: string;
}

const RESEND_API_URL = "https://api.resend.com/emails";
// Defense-in-depth, same rationale as the old nodemailer connection/socket
// timeouts this replaces: bounds how long a single send can hang the caller
// regardless of any outer timeout (see auth.service.ts's withTimeout()).
const RESEND_TIMEOUT_MS = 10_000;

// Thrown for any non-2xx response or network-level failure talking to the
// Resend API. `.message` is deliberately generic and never carries the raw
// Resend response body -- that body can echo back request fields (recipient,
// subject) and it must stay safe to pass to a plain `console.error(err)`
// call site elsewhere in the codebase. `.code` and `.statusCode` carry the
// safe, non-content diagnostic details instead.
export class EmailProviderError extends Error {
  code?: string;
  statusCode?: number;

  constructor(message: string, opts: { code?: string; statusCode?: number; cause?: unknown } = {}) {
    super(message, opts.cause !== undefined ? { cause: opts.cause } : undefined);
    this.name = "EmailProviderError";
    this.code = opts.code;
    this.statusCode = opts.statusCode;
  }
}

async function sendViaResend(opts: EmailOptions): Promise<{ messageId?: string }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), RESEND_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        // Never logged: kept only in this request's Authorization header.
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
        ...(opts.idempotencyKey ? { "Idempotency-Key": opts.idempotencyKey } : {}),
      },
      body: JSON.stringify({
        from: `"Compex Solution" <${env.EMAIL_FROM}>`,
        to: [opts.to],
        ...(opts.replyTo ? { reply_to: opts.replyTo } : {}),
        subject: opts.subject,
        ...(opts.text ? { text: opts.text } : {}),
        html: opts.html,
        ...(opts.attachments?.length
          ? {
              attachments: opts.attachments.map((attachment) => ({
                filename: attachment.filename,
                content: attachment.content.toString("base64"),
                content_type: attachment.contentType,
              })),
            }
          : {}),
      }),
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new EmailProviderError("Resend API request timed out", { code: "ETIMEDOUT" });
    }
    throw new EmailProviderError("Resend API request failed", {
      code: error instanceof Error ? error.name : "NetworkError",
      cause: error,
    });
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    // Resend's JSON error body is `{ name, message }`. `name` is a stable
    // error-type identifier (e.g. "validation_error", "rate_limit_exceeded")
    // safe to log; the free-text `message` is intentionally never attached
    // to the thrown error -- see EmailProviderError above.
    let errorCode: string | undefined;
    try {
      const body = (await response.json()) as { name?: unknown };
      errorCode = typeof body?.name === "string" ? body.name : undefined;
    } catch {
      // Non-JSON error body -- fall through with no code.
    }
    throw new EmailProviderError(`Resend API rejected the request (status ${response.status})`, {
      code: errorCode,
      statusCode: response.status,
    });
  }

  const data = (await response.json()) as { id?: string };
  return { messageId: data.id };
}

function getSmtpTransport() {
  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT ?? 587,
    secure: (env.SMTP_PORT ?? 587) === 465,
    requireTLS: true,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 10_000,
  });
}

export function smtpMessageId(idempotencyKey: string): string {
  const domain = env.EMAIL_FROM.split("@")[1] ?? "compexsolution.com";
  return `<${idempotencyKey.replace(/[^A-Za-z0-9.-]/g, ".")}@${domain}>`;
}

// Failures that provably happened BEFORE any message data was sent: refused or
// unresolvable connections. Timeouts and resets are deliberately absent for SMTP:
// nodemailer reports a timeout or reset while waiting for the reply to DATA as
// command "CONN" too, so they cannot be told apart from a connect-phase failure and
// the server may already have accepted the message (retrying would double-send).
const TRANSIENT_NETWORK_CODES = new Set(["ECONNREFUSED", "EDNS", "EAI_AGAIN", "ENOTFOUND"]);
const SMTP_ERROR_CODES = ["ETIMEDOUT", "ECONNECTION", "ECONNRESET", "ESOCKET"];
const SAFE_SMTP_CODES = new Set([...TRANSIENT_NETWORK_CODES, ...SMTP_ERROR_CODES, "EAUTH", "EENVELOPE", "EMESSAGE", "ETLS", "ESTREAM", "EPROTOCOL"]);
const SAFE_SMTP_COMMANDS = new Set(["CONN", "EHLO", "HELO", "STARTTLS", "AUTH", "AUTH PLAIN", "AUTH LOGIN", "MAIL FROM", "RCPT TO", "DATA", "QUIT"]);

async function sendViaSmtp(opts: EmailOptions): Promise<{ messageId?: string }> {
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    throw new Error("SMTP email provider is not configured");
  }

  const result = await getSmtpTransport().sendMail({
    from: `"Compex Solution" <${env.EMAIL_FROM}>`,
    ...(opts.idempotencyKey ? { messageId: smtpMessageId(opts.idempotencyKey) } : {}),
    to: opts.to,
    replyTo: opts.replyTo,
    subject: opts.subject,
    text: opts.text,
    html: opts.html,
    attachments: opts.attachments,
  }).catch((error: unknown) => {
    // SMTP responses can contain credentials or addresses; never retain the raw
    // error. Only whitelisted machine codes and SMTP command names survive, which
    // is enough for retry classification (isTransientEmailError) and safe logs.
    const details = error as { code?: string; command?: string; responseCode?: number } | null;
    throw Object.assign(new Error("SMTP email delivery failed"), {
      code: details?.code && SAFE_SMTP_CODES.has(details.code) ? details.code : "ESMTP",
      command: details?.command && SAFE_SMTP_COMMANDS.has(details.command.toUpperCase()) ? details.command.toUpperCase() : undefined,
      responseCode: typeof details?.responseCode === "number" ? details.responseCode : undefined,
    });
  });
  return { messageId: result.messageId };
}

export async function sendEmail(opts: EmailOptions): Promise<{ messageId?: string }> {
  if (env.EMAIL_PROVIDER === "log") {
    throw new Error("Email delivery is disabled in this environment");
  }

  if (env.EMAIL_PROVIDER === "test") {
    if (env.NODE_ENV !== "test") {
      throw new Error("The test email provider is allowed only when NODE_ENV=test");
    }
    await prisma.testEmail.create({
      data: {
        to: opts.to,
        subject: opts.subject,
        html: opts.html,
        actionUrl: opts.testActionUrl,
      },
    });
    return { messageId: "test-email" };
  }

  if (env.EMAIL_PROVIDER === "smtp") {
    return sendViaSmtp(opts);
  }

  if (!env.RESEND_API_KEY) {
    throw new Error("Email provider is not configured");
  }

  return sendViaResend(opts);
}

const RETRY_DELAYS_MS = [500, 2000];
const RETRY_BUDGET_MS = 30_000;

// Email clients cannot resolve the frontend's relative `/compex-logo.jpeg`
// path. Keep this as an absolute HTTPS URL so Gmail/Outlook can fetch the
// same approved brand asset from the live website.
const EMAIL_LOGO_URL = "https://www.compexsolution.com/compex-logo.jpeg";


// Safe diagnostics only -- never error.message/.response/.hostname/.address,
// which can echo recipients, message content or connection details.
export interface EmailErrorDiagnostics {
  errorName: string;
  code?: string;
  command?: string;
  responseCode?: number;
  statusCode?: number;
  timeoutLikely: boolean;
}

export function describeEmailError(error: unknown): EmailErrorDiagnostics {
  const details = error as { code?: unknown; command?: unknown; responseCode?: unknown; statusCode?: unknown } | undefined;
  const code = typeof details?.code === "string" ? details.code : undefined;
  return {
    errorName: error instanceof Error ? error.name : "UnknownError",
    code,
    command: typeof details?.command === "string" ? details.command : undefined,
    responseCode: typeof details?.responseCode === "number" ? details.responseCode : undefined,
    statusCode: typeof details?.statusCode === "number" ? details.statusCode : undefined,
    timeoutLikely: code === "ETIMEDOUT",
  };
}

// Short, content-free reason suitable for storing on a record (e.g. FollowUp.failureReason).
export function emailFailureReason(error: unknown): string {
  const d = describeEmailError(error);
  return [d.errorName, d.code, d.responseCode ?? d.statusCode].filter((part) => part !== undefined).join(" ");
}

// Transient = worth retrying the same message:
// - Resend: timeout, network failure, 429, 5xx.
// - SMTP: connect-phase failures (refused/unresolvable) and 4xx replies. SMTP 5xx is
//   permanent; timeouts/resets are NOT retried (see TRANSIENT_NETWORK_CODES).
export function isTransientEmailError(error: unknown): boolean {
  if (error instanceof EmailProviderError) {
    if (error.code === "ETIMEDOUT") return true;
    const status = error.statusCode;
    return status === undefined || status === 429 || status >= 500;
  }
  const d = describeEmailError(error);
  if (d.responseCode !== undefined) return d.responseCode >= 400 && d.responseCode < 500;
  return d.code !== undefined && TRANSIENT_NETWORK_CODES.has(d.code);
}

// Bounded retry (3 attempts total) for one logical notification. Pass
// opts.idempotencyKey: Resend dedupes on it, and over SMTP it becomes a fixed
// Message-ID, which Gmail uses to drop a duplicate delivery.
export async function sendEmailWithRetry(
  opts: EmailOptions,
  delays: readonly number[] = RETRY_DELAYS_MS,
): Promise<{ messageId?: string; attempts: number }> {
  const startedAt = Date.now();
  for (let attempt = 0; ; attempt++) {
    try {
      return { ...(await sendEmail(opts)), attempts: attempt + 1 };
    } catch (error) {
      if (attempt >= delays.length || !isTransientEmailError(error)) throw error;
      // The caller's own timeout cannot cancel this loop, so it stops itself: no new
      // attempt may start once the budget would be exceeded.
      if (Date.now() - startedAt + delays[attempt] > RETRY_BUDGET_MS) throw error;
      await new Promise((resolve) => setTimeout(resolve, delays[attempt]));
    }
  }
}

export function enquiryAcknowledgementEmail(customerName: string, referenceNumber: string): string {
  const safeReference = escapeHtml(referenceNumber);
  return emailShell(
    "We received your enquiry",
    `Your Compex Solution enquiry ${referenceNumber} is confirmed.`,
    `
      <p style="margin:0 0 8px;color:#1769E0;font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase">Enquiry received</p>
      <h1 style="margin:0 0 18px;color:#0B1F3A;font-size:28px;line-height:1.2">Thanks for contacting us</h1>
      <p style="margin:0 0 18px;font-size:16px;line-height:1.6">Dear ${escapeHtml(customerName)},</p>
      <p style="margin:0 0 20px;font-size:16px;line-height:1.6">Your requirement has been received by the Compex Solution sales team. We will review it and reply within one business day.</p>
      <table role="presentation" style="width:100%;border-collapse:separate;border-spacing:0;margin:24px 0;background:#F0F5FF;border:1px solid #D7E4FF;border-radius:10px">
        <tr><td style="padding:16px 18px;color:#667085;font-size:13px">REFERENCE NUMBER</td><td style="padding:16px 18px;color:#0B1F3A;font-size:16px;font-weight:700;text-align:right">${safeReference}</td></tr>
      </table>
      <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#475467">Please quote <strong>${safeReference}</strong> in any follow-up. You can reply directly to this email.</p>
      <p style="margin:0;font-size:14px;line-height:1.6;color:#475467">Need help? Email <a href="mailto:sales@compexsolution.com" style="color:#1769E0;font-weight:700">sales@compexsolution.com</a>.</p>
    `,
  );
}

function emailShell(title: string, preheader: string, content: string): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="x-apple-disable-message-reformatting"><title>${escapeHtml(title)}</title></head><body style="margin:0;background:#F4F7FB;font-family:Arial,Helvetica,sans-serif;color:#344054">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${escapeHtml(preheader)}</div>
<table role="presentation" style="width:100%;border-collapse:collapse;background:#F4F7FB"><tr><td style="padding:28px 12px">
  <table role="presentation" style="width:100%;max-width:640px;margin:0 auto;border-collapse:separate;border-spacing:0;background:#fff;border:1px solid #E4E7EC;border-radius:14px;overflow:hidden">
    <tr><td style="padding:18px 30px;background:#fff;border-bottom:4px solid #0B1F3A"><table role="presentation" style="width:100%;border-collapse:collapse"><tr><td style="width:150px;vertical-align:middle"><img src="${EMAIL_LOGO_URL}" alt="Compex Solution" width="140" style="display:block;width:140px;max-width:100%;height:auto;border:0;outline:none;text-decoration:none" /></td><td style="vertical-align:middle;padding-left:16px"><div style="color:#0B1F3A;font-size:19px;font-weight:700">Compex Solution</div><div style="margin-top:3px;color:#667085;font-size:12px">Electronic component sourcing &amp; procurement</div></td></tr></table></td></tr>
    <tr><td style="padding:34px 30px">${content}</td></tr>
    <tr><td style="padding:18px 30px;background:#F8FAFC;border-top:1px solid #EAECF0;color:#667085;font-size:12px;line-height:1.6;text-align:center">Compex Solution Pvt. Ltd. &nbsp;|&nbsp; <a href="mailto:sales@compexsolution.com" style="color:#1769E0;text-decoration:none">sales@compexsolution.com</a><br>Industrial electronic component sourcing from Gandhinagar, Gujarat</td></tr>
  </table>
</td></tr></table></body></html>`;
}

function escapeHtml(value?: string | null): string {
  const replacements: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return (value ?? "").replace(/[&<>"']/g, (char) => replacements[char]!);
}

export function websiteEnquiryEmail(input: {
  referenceNumber: string;
  source: "CONTACT" | "REQUEST_QUOTE" | "BOM";
  submittedAt: string;
  contactName: string;
  companyName: string;
  contactEmail: string;
  contactPhone?: string;
  subject?: string;
  message: string;
  deliveryLocation?: string;
  requiredDate?: string;
  items: Array<{ mpn: string; manufacturer?: string | null; description?: string | null; quantity: number }>;
  adminUrl: string;
}): string {
  const items = input.items.length
    ? input.items.map((item) => `<tr><td style="padding:12px;border-bottom:1px solid #EAECF0;font-weight:700;color:#0B1F3A">${escapeHtml(item.mpn)}${item.description ? `<div style="margin-top:5px;font-size:12px;line-height:1.45;font-weight:400;color:#667085">${escapeHtml(item.description)}</div>` : ""}</td><td style="padding:12px;border-bottom:1px solid #EAECF0">${escapeHtml(item.manufacturer ?? "—")}</td><td style="padding:12px;border-bottom:1px solid #EAECF0;text-align:right">${item.quantity}</td></tr>`).join("")
    : `<tr><td colspan="3" style="padding:12px;color:#667085">No line items supplied.</td></tr>`;
  const label = input.source === "CONTACT" ? "Website Enquiry" : input.source === "BOM" ? "BOM Enquiry" : "RFQ";
  return emailShell(
    `New ${label} — ${input.referenceNumber}`,
    `New ${label} received from the Compex website. Reference ${input.referenceNumber}.`,
    `<p style="margin:0 0 8px;color:#1769E0;font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase">Website enquiry</p>
      <h1 style="margin:0 0 22px;color:#0B1F3A;font-size:26px;line-height:1.2">New ${label} <span style="color:#1769E0">${escapeHtml(input.referenceNumber)}</span></h1>
      <table role="presentation" style="width:100%;border-collapse:collapse;margin:0 0 24px;font-size:14px">
        <tr><td style="padding:9px 0;color:#667085;width:38%">Origin</td><td style="padding:9px 0;color:#0B1F3A;font-weight:700">Compex website (compexsolution.com)</td></tr>
        <tr><td style="padding:9px 0;color:#667085">Source</td><td style="padding:9px 0">${escapeHtml(input.source.replaceAll("_", " "))}</td></tr>
        <tr><td style="padding:9px 0;color:#667085">Submitted</td><td style="padding:9px 0">${escapeHtml(input.submittedAt)}</td></tr>
        <tr><td style="padding:9px 0;color:#667085">Customer</td><td style="padding:9px 0">${escapeHtml(input.contactName)}${input.companyName ? ` · ${escapeHtml(input.companyName)}` : ""}</td></tr>
        <tr><td style="padding:9px 0;color:#667085">Email</td><td style="padding:9px 0"><a href="mailto:${escapeHtml(input.contactEmail)}" style="color:#1769E0">${escapeHtml(input.contactEmail)}</a></td></tr>
        ${input.contactPhone ? `<tr><td style="padding:9px 0;color:#667085">Phone</td><td style="padding:9px 0">${escapeHtml(input.contactPhone)}</td></tr>` : ""}
        ${input.subject ? `<tr><td style="padding:9px 0;color:#667085">Subject</td><td style="padding:9px 0">${escapeHtml(input.subject)}</td></tr>` : ""}
        ${input.deliveryLocation ? `<tr><td style="padding:9px 0;color:#667085">Delivery location</td><td style="padding:9px 0">${escapeHtml(input.deliveryLocation)}</td></tr>` : ""}
        ${input.requiredDate ? `<tr><td style="padding:9px 0;color:#667085">Required date</td><td style="padding:9px 0">${escapeHtml(input.requiredDate)}</td></tr>` : ""}
      </table>
      <p style="margin:0 0 8px;color:#0B1F3A;font-weight:700">Requested components</p>
      <table role="presentation" style="width:100%;border-collapse:collapse;margin:0 0 24px;border:1px solid #EAECF0"><thead><tr style="background:#F8FAFC"><th style="padding:12px;text-align:left;font-size:12px;color:#667085">PART NUMBER</th><th style="padding:12px;text-align:left;font-size:12px;color:#667085">MANUFACTURER</th><th style="padding:12px;text-align:right;font-size:12px;color:#667085">QTY</th></tr></thead><tbody>${items}</tbody></table>
      <p style="margin:0 0 8px;color:#0B1F3A;font-weight:700">Message</p><p style="margin:0 0 24px;line-height:1.6;white-space:normal">${escapeHtml(input.message).replaceAll("\n", "<br>")}</p>
      <p style="margin:0"><a href="${escapeHtml(input.adminUrl)}" style="display:inline-block;background:#1769E0;color:#fff;padding:12px 18px;border-radius:7px;text-decoration:none;font-weight:700">Review in Compex Admin</a></p>`,
  );
}

export function rfqConfirmationEmail(
  customerName: string,
  rfqNumber: string,
  itemCount: number,
  deliveryLocation: string | null,
): string {
  return `
<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#333">
  <div style="background:#0B1F3A;padding:24px 32px">
    <h1 style="color:#fff;margin:0;font-size:20px">Compex Solution</h1>
    <p style="color:#aac;margin:4px 0 0;font-size:13px">Electronic Component Sourcing & Procurement</p>
  </div>
  <div style="padding:32px">
    <h2 style="color:#0B1F3A;margin-top:0">RFQ Received — ${rfqNumber}</h2>
    <p>Dear ${escapeHtml(customerName)},</p>
    <p>Thank you for submitting your Request for Quotation. We have received your requirement and our sourcing team will review it shortly.</p>
    <table style="width:100%;border-collapse:collapse;margin:20px 0">
      <tr><td style="padding:8px;color:#666;width:40%">RFQ Number</td><td style="padding:8px;font-weight:bold">${rfqNumber}</td></tr>
      <tr style="background:#f8f8f8"><td style="padding:8px;color:#666">Items</td><td style="padding:8px">${itemCount} line item${itemCount !== 1 ? "s" : ""}</td></tr>
      ${deliveryLocation ? `<tr><td style="padding:8px;color:#666">Delivery Location</td><td style="padding:8px">${deliveryLocation}</td></tr>` : ""}
    </table>
    <p><strong>What happens next?</strong></p>
    <ol style="color:#555;line-height:1.8">
      <li>Our team reviews your requirement (typically within 1 business day)</li>
      <li>We source from our verified vendor network</li>
      <li>You receive a detailed quotation with pricing and lead times</li>
    </ol>
    <p>If you have any questions, please contact us at <a href="mailto:sales@compexsolution.com">sales@compexsolution.com</a>.</p>
  </div>
  <div style="background:#f4f4f4;padding:16px 32px;font-size:12px;color:#888;text-align:center">
    Compex Solution Pvt. Ltd. &nbsp;|&nbsp; sales@compexsolution.com
  </div>
</div>`;
}

export function quotationEmail(
  customerName: string,
  quotationNumber: string,
  total: string,
  currency: string,
  validUntil: string,
  portalUrl: string,
): string {
  return `
<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#333">
  <div style="background:#0B1F3A;padding:24px 32px">
    <h1 style="color:#fff;margin:0;font-size:20px">Compex Solution</h1>
    <p style="color:#aac;margin:4px 0 0;font-size:13px">Electronic Component Sourcing & Procurement</p>
  </div>
  <div style="padding:32px">
    <h2 style="color:#0B1F3A;margin-top:0">Quotation Ready — ${quotationNumber}</h2>
    <p>Dear ${escapeHtml(customerName)},</p>
    <p>Your quotation is ready. Please find the details below.</p>
    <table style="width:100%;border-collapse:collapse;margin:20px 0">
      <tr><td style="padding:8px;color:#666;width:40%">Quotation Number</td><td style="padding:8px;font-weight:bold">${quotationNumber}</td></tr>
      <tr style="background:#f8f8f8"><td style="padding:8px;color:#666">Total</td><td style="padding:8px;font-weight:bold">${currency} ${total}</td></tr>
      <tr><td style="padding:8px;color:#666">Valid Until</td><td style="padding:8px">${validUntil}</td></tr>
    </table>
    <p style="margin:24px 0">
      <a href="${portalUrl}" style="background:#1769E0;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:bold">View Quotation</a>
    </p>
    <p style="font-size:13px;color:#666">The quotation PDF is attached to this email for your reference.</p>
    <p>For any questions, contact us at <a href="mailto:sales@compexsolution.com">sales@compexsolution.com</a>.</p>
  </div>
  <div style="background:#f4f4f4;padding:16px 32px;font-size:12px;color:#888;text-align:center">
    Compex Solution Pvt. Ltd. &nbsp;|&nbsp; sales@compexsolution.com
  </div>
</div>`;
}

export function vendorRfqEmail(
  vendorName: string,
  vendorRfqNumber: string,
  items: Array<{ mpn: string; manufacturer?: string | null; quantity: number }>,
  notes?: string | null,
): string {
  const rows = items
    .map(
      (item) =>
        `<tr><td style="padding:8px;border-bottom:1px solid #eee">${escapeHtml(item.mpn)}</td><td style="padding:8px;border-bottom:1px solid #eee">${escapeHtml(item.manufacturer ?? "—")}</td><td style="padding:8px;border-bottom:1px solid #eee">${item.quantity}</td></tr>`,
    )
    .join("");
  return `
<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#333">
  <div style="background:#0B1F3A;padding:24px 32px">
    <h1 style="color:#fff;margin:0;font-size:20px">Compex Solution</h1>
    <p style="color:#aac;margin:4px 0 0;font-size:13px">Electronic Component Sourcing & Procurement</p>
  </div>
  <div style="padding:32px">
    <h2 style="color:#0B1F3A;margin-top:0">Request for Quotation — ${escapeHtml(vendorRfqNumber)}</h2>
    <p>Dear ${escapeHtml(vendorName)},</p>
    <p>We would like to request your best pricing, lead time, and MOQ for the following components:</p>
    <table style="width:100%;border-collapse:collapse;margin:20px 0">
      <thead><tr style="background:#f8f8f8"><th style="padding:8px;text-align:left">MPN</th><th style="padding:8px;text-align:left">Manufacturer</th><th style="padding:8px;text-align:left">Quantity</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    ${notes ? `<p><strong>Additional notes:</strong> ${escapeHtml(notes)}</p>` : ""}
    <p>Please reply to this email with your quotation at your earliest convenience.</p>
  </div>
  <div style="background:#f4f4f4;padding:16px 32px;font-size:12px;color:#888;text-align:center">
    Compex Solution Pvt. Ltd. &nbsp;|&nbsp; sales@compexsolution.com
  </div>
</div>`;
}

export function followUpEmail(
  customerName: string,
  rfqNumber: string,
  type: "DAY_1" | "DAY_3" | "DAY_7" | "DAY_14",
  quotationNumber?: string,
): string {
  const messages: Record<string, string> = {
    DAY_1: `We wanted to confirm that we have received your RFQ <strong>${rfqNumber}</strong> and our team is actively working on it. You can expect a detailed quotation soon.`,
    DAY_3: quotationNumber
      ? `Your quotation <strong>${quotationNumber}</strong> for RFQ <strong>${rfqNumber}</strong> has been prepared. Please log in to your portal to review and accept it.`
      : `We are still working on sourcing components for your RFQ <strong>${rfqNumber}</strong>. We will update you as soon as we have pricing.`,
    DAY_7: `We wanted to check in on your requirement for RFQ <strong>${rfqNumber}</strong>. Please let us know if your requirement is still active or if we can assist further.`,
    DAY_14: `This is a final follow-up regarding your RFQ <strong>${rfqNumber}</strong>. If you are still looking for components, we are here to help.`,
  };

  return `
<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#333">
  <div style="background:#0B1F3A;padding:24px 32px">
    <h1 style="color:#fff;margin:0;font-size:20px">Compex Solution</h1>
  </div>
  <div style="padding:32px">
    <p>Dear ${escapeHtml(customerName)},</p>
    <p>${messages[type]}</p>
    <p>Contact us at <a href="mailto:sales@compexsolution.com">sales@compexsolution.com</a>.</p>
  </div>
  <div style="background:#f4f4f4;padding:16px 32px;font-size:12px;color:#888;text-align:center">
    Compex Solution Pvt. Ltd. &nbsp;|&nbsp; sales@compexsolution.com
  </div>
</div>`;
}

export function verificationEmail(token: string, baseUrl: string): string {
  const url = `${baseUrl.replace(/\/$/, "")}/verify-email?token=${encodeURIComponent(token)}`;
  return emailShell(
    "Verify your Compex Solution account",
    "Confirm your email to activate your Compex Solution customer account.",
    `<p style="margin:0 0 8px;color:#1769E0;font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase">Account security</p>
      <h1 style="margin:0 0 16px;color:#0B1F3A;font-size:28px;line-height:1.2">Confirm your email address</h1>
      <p style="margin:0 0 22px;font-size:16px;line-height:1.6">Thanks for creating a Compex Solution customer account. Confirm this email address to activate your account and access your sourcing portal.</p>
      <p style="margin:0 0 26px"><a href="${escapeHtml(url)}" style="display:inline-block;background:#1769E0;color:#fff;padding:13px 22px;border-radius:7px;text-decoration:none;font-weight:700">Verify email address</a></p>
      <p style="margin:0 0 10px;font-size:13px;line-height:1.6;color:#667085">This verification link expires in 24 hours.</p>
      <p style="margin:0;font-size:12px;line-height:1.6;color:#98A2B3;word-break:break-all">If the button does not work, copy and paste this link:<br>${escapeHtml(url)}</p>`,
  );
}

export function verificationEmailText(token: string, baseUrl: string): string {
  const url = `${baseUrl.replace(/\/$/, "")}/verify-email?token=${encodeURIComponent(token)}`;
  return `Confirm your Compex Solution email address\n\nActivate your customer account by opening this link:\n${url}\n\nThis link expires in 24 hours.`;
}

export function enquiryAcknowledgementEmailText(customerName: string, referenceNumber: string): string {
  return `Dear ${customerName},\n\nThank you for contacting Compex Solution. Your enquiry has been received.\n\nReference: ${referenceNumber}\n\nOur sales team will review it and reply within one business day. You can reply directly to this email or contact sales@compexsolution.com.`;
}

export function accountSetupEmail(token: string, baseUrl: string): string {
  const setupUrl = `${baseUrl}/setup-account?token=${encodeURIComponent(token)}`;
  return `
<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#333">
  <h2>Set up your Compex Solution customer account</h2>
  <p>An administrator created a customer account for you. Confirm control of this email and choose your own password to activate it.</p>
  <p><a href="${setupUrl}">Set up account</a></p>
  <p>This link expires in 24 hours and can be used once.</p>
</div>`;
}
