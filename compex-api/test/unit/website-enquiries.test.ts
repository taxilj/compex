import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  auditCreate: vi.fn(),
  auditInTx: vi.fn(),
  findUnique: vi.fn(),
  leadCreate: vi.fn(),
  leadUpdate: vi.fn(),
  queryRaw: vi.fn(),
  sendEmail: vi.fn(),
  transaction: vi.fn(),
  websiteEnquiryEmail: vi.fn(() => "<html>message</html>"),
  env: { CORS_ORIGIN: "https://compex-frontend.vercel.app", ENQUIRY_NOTIFICATION_TO: "sales@compexsolution.com", ENQUIRY_ACK_ENABLED: false },
}));

vi.mock("../../src/config/env.js", () => ({
  env: mocks.env,
}));
vi.mock("../../src/lib/audit.js", () => ({ auditInTx: mocks.auditInTx }));
vi.mock("../../src/lib/email.js", async () => ({
  describeEmailError: (await vi.importActual<typeof import("../../src/lib/email.js")>("../../src/lib/email.js")).describeEmailError,
  sendEmailWithRetry: mocks.sendEmail,
  websiteEnquiryEmail: mocks.websiteEnquiryEmail,
  enquiryAcknowledgementEmail: vi.fn(() => "<html>ack</html>"),
  enquiryAcknowledgementEmailText: vi.fn(() => "ack"),
}));
vi.mock("../../src/lib/prisma.js", () => ({
  prisma: {
    lead: { findUnique: mocks.findUnique, update: mocks.leadUpdate },
    auditLog: { create: mocks.auditCreate },
    $transaction: mocks.transaction,
  },
}));

import { createWebsiteEnquiry, WebsiteEnquirySchema } from "../../src/modules/leads/website-enquiries.service.js";

const contact = {
  source: "CONTACT" as const,
  contactName: "Asha Buyer",
  contactEmail: "ASHA@EXAMPLE.COM",
  companyName: "Example Components",
  message: "Please contact me about sourcing.",
};

function record(source = "CONTACT") {
  return {
    id: "lead-1",
    referenceNumber: source === "CONTACT" ? "ENQ-2026-000001" : "RFQ-2026-000001",
    source,
    createdAt: new Date("2026-08-25T10:00:00.000Z"),
    notificationStatus: "PENDING",
    items: [],
  };
}

describe("website enquiry intake", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.env.ENQUIRY_ACK_ENABLED = false;
    mocks.findUnique.mockResolvedValue(undefined);
    mocks.queryRaw.mockResolvedValue([{ nextval: 1n }]);
    mocks.leadCreate.mockResolvedValue(record());
    mocks.auditInTx.mockResolvedValue(undefined);
    mocks.auditCreate.mockResolvedValue(undefined);
    mocks.leadUpdate.mockResolvedValue(undefined);
    mocks.sendEmail.mockResolvedValue({ messageId: "smtp-123" });
    mocks.transaction.mockImplementation(async (callback: (tx: unknown) => unknown) => callback({
      $queryRaw: mocks.queryRaw,
      lead: { create: mocks.leadCreate },
      auditLog: { create: mocks.auditCreate },
    }));
  });

  it("persists a contact enquiry before sending to the configured sales recipient with Reply-To", async () => {
    const input = WebsiteEnquirySchema.parse(contact);
    const result = await createWebsiteEnquiry(input, "a2cb8e55-f56a-4aac-b199-0ed3e9d7adc1", {});

    expect(result.lead.referenceNumber).toBe("ENQ-2026-000001");
    expect(mocks.leadCreate).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ source: "CONTACT", referenceNumber: "ENQ-2026-000001", contactEmail: "asha@example.com" }),
    }));
    expect(mocks.sendEmail).toHaveBeenCalledWith(expect.objectContaining({
      to: "sales@compexsolution.com",
      replyTo: "asha@example.com",
    }));
    expect(mocks.leadUpdate).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ notificationStatus: "SENT", notificationMessageId: "smtp-123" }) }));
  });

  it("persists a quote enquiry with component line items", async () => {
    mocks.leadCreate.mockResolvedValue(record("REQUEST_QUOTE"));
    const input = WebsiteEnquirySchema.parse({
      ...contact,
      source: "REQUEST_QUOTE",
      items: [{ mpn: "STM32F103C8T6", manufacturer: "ST", quantity: 5000 }],
    });

    await createWebsiteEnquiry(input, undefined, {});
    expect(mocks.leadCreate).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        source: "REQUEST_QUOTE",
        items: { create: [expect.objectContaining({ mpn: "STM32F103C8T6", quantity: 5000, lineNumber: 1 })] },
      }),
    }));
  });

  it("rejects malformed email and header-injection input", () => {
    expect(WebsiteEnquirySchema.safeParse({ ...contact, contactEmail: "bad\r\nBcc: victim@example.com" }).success).toBe(false);
    expect(WebsiteEnquirySchema.safeParse({ ...contact, source: "REQUEST_QUOTE" }).success).toBe(false);
  });

  it("keeps the enquiry when email delivery fails and records FAILED", async () => {
    mocks.sendEmail.mockRejectedValue(new Error("SMTP timeout"));
    const result = await createWebsiteEnquiry(WebsiteEnquirySchema.parse(contact), undefined, {});

    expect(result.lead.id).toBe("lead-1");
    expect(mocks.leadUpdate).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ notificationStatus: "FAILED", notificationError: "Notification delivery failed" }),
    }));
  });

  it("logs a sanitized diagnostic event on notification failure, with no secrets or content", async () => {
    const timeoutError = Object.assign(new Error("Connection timeout"), {
      name: "Error",
      code: "ETIMEDOUT",
      command: "CONN",
    });
    mocks.sendEmail.mockRejectedValue(timeoutError);
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    await createWebsiteEnquiry(WebsiteEnquirySchema.parse(contact), undefined, {});

    const logged = errorSpy.mock.calls.map((call) => call[0] as string).find((line) => line.includes("website_enquiry_notification_failed"));
    expect(logged).toBeDefined();
    const event = JSON.parse(logged!);

    expect(event).toMatchObject({
      event: "website_enquiry_notification_failed",
      referenceNumber: "ENQ-2026-000001",
      status: "FAILED",
      code: "ETIMEDOUT",
      command: "CONN",
      timeoutLikely: true,
    });
    expect(typeof event.elapsedMs).toBe("number");
    expect(typeof event.timestamp).toBe("string");

    const serialized = logged!.toLowerCase();
    expect(serialized).not.toContain("asha@example.com");
    expect(serialized).not.toContain(contact.message.toLowerCase());
    expect(serialized).not.toContain("connection timeout"); // error.message excluded
    expect(event).not.toHaveProperty("message");
    expect(event).not.toHaveProperty("host");
    expect(event).not.toHaveProperty("hostname");
    expect(event).not.toHaveProperty("to");
    expect(event).not.toHaveProperty("password");
    expect(event).not.toHaveProperty("user");

    errorSpy.mockRestore();
  });

  it("never leaks host/address/port/syscall fields even from a realistic Node connection-error shape", async () => {
    // Mirrors the real shape of a Node ECONNREFUSED/ENOTFOUND error, which carries
    // the target host/IP directly on the error object -- this must never reach the log.
    const connectionRefused = Object.assign(new Error("connect ECONNREFUSED 203.0.113.10:587"), {
      name: "Error",
      code: "ESOCKET",
      command: "CONN",
      errno: -111,
      syscall: "connect",
      address: "203.0.113.10",
      port: 587,
      hostname: "smtp.internal.example.com",
    });
    mocks.sendEmail.mockRejectedValue(connectionRefused);
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    await createWebsiteEnquiry(WebsiteEnquirySchema.parse(contact), undefined, {});

    const logged = errorSpy.mock.calls.map((call) => call[0] as string).find((line) => line.includes("website_enquiry_notification_failed"));
    expect(logged).toBeDefined();
    const event = JSON.parse(logged!);

    // ESOCKET is a generic socket failure, not one of nodemailer's timeout codes --
    // must NOT be reported as a likely timeout.
    expect(event.timeoutLikely).toBe(false);
    expect(event.code).toBe("ESOCKET");

    const serialized = logged!.toLowerCase();
    expect(serialized).not.toContain("203.0.113.10");
    expect(serialized).not.toContain("smtp.internal.example.com");
    expect(serialized).not.toContain("econnrefused");
    expect(event).not.toHaveProperty("address");
    expect(event).not.toHaveProperty("port");
    expect(event).not.toHaveProperty("hostname");
    expect(event).not.toHaveProperty("host");
    expect(event).not.toHaveProperty("syscall");
    expect(event).not.toHaveProperty("errno");
    expect(event).not.toHaveProperty("message");

    errorSpy.mockRestore();
  });

  it("logs a sanitized success event on notification success, with no email address or content", async () => {
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});

    await createWebsiteEnquiry(WebsiteEnquirySchema.parse(contact), undefined, {});

    const logged = logSpy.mock.calls.map((call) => call[0] as string).find((line) => line.includes("website_enquiry_notification_sent"));
    expect(logged).toBeDefined();
    const event = JSON.parse(logged!);

    expect(event).toMatchObject({
      event: "website_enquiry_notification_sent",
      referenceNumber: "ENQ-2026-000001",
      status: "SENT",
    });
    expect(typeof event.elapsedMs).toBe("number");
    expect(typeof event.timestamp).toBe("string");

    const serialized = logged!.toLowerCase();
    expect(serialized).not.toContain("asha@example.com");
    expect(serialized).not.toContain(contact.message.toLowerCase());
    expect(event).not.toHaveProperty("to");
    expect(event).not.toHaveProperty("html");

    logSpy.mockRestore();
  });

  it("logs the Resend HTTP status/error code on notification failure, with no API key or response body leakage", async () => {
    // Mirrors the shape EmailProviderError (src/lib/email.ts) throws for a
    // non-2xx Resend response -- statusCode/code only, no raw response body.
    const resendError = Object.assign(new Error("Resend API rejected the request (status 429)"), {
      name: "EmailProviderError",
      code: "rate_limit_exceeded",
      statusCode: 429,
    });
    mocks.sendEmail.mockRejectedValue(resendError);
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    await createWebsiteEnquiry(WebsiteEnquirySchema.parse(contact), undefined, {});

    const logged = errorSpy.mock.calls.map((call) => call[0] as string).find((line) => line.includes("website_enquiry_notification_failed"));
    expect(logged).toBeDefined();
    const event = JSON.parse(logged!);

    expect(event).toMatchObject({
      event: "website_enquiry_notification_failed",
      referenceNumber: "ENQ-2026-000001",
      status: "FAILED",
      errorName: "EmailProviderError",
      code: "rate_limit_exceeded",
      statusCode: 429,
    });

    const serialized = logged!.toLowerCase();
    expect(serialized).not.toContain("asha@example.com");
    expect(serialized).not.toContain("re_"); // no API key prefix ever ends up in this log line
    expect(event).not.toHaveProperty("message");
    expect(event).not.toHaveProperty("to");

    errorSpy.mockRestore();
  });

  it("returns an existing enquiry for a repeated idempotency key without another email", async () => {
    mocks.findUnique.mockResolvedValue(record());
    const result = await createWebsiteEnquiry(WebsiteEnquirySchema.parse(contact), "a2cb8e55-f56a-4aac-b199-0ed3e9d7adc1", {});

    expect(result.duplicate).toBe(true);
    expect(mocks.transaction).not.toHaveBeenCalled();
    expect(mocks.sendEmail).not.toHaveBeenCalled();
  });

  it("uses a per-lead idempotency key for the sales notification and sends no ack by default", async () => {
    await createWebsiteEnquiry(WebsiteEnquirySchema.parse(contact), undefined, {});
    expect(mocks.sendEmail).toHaveBeenCalledTimes(1);
    expect(mocks.sendEmail).toHaveBeenCalledWith(expect.objectContaining({ idempotencyKey: "enquiry-notify/lead-1" }));
  });

  it("sends a customer acknowledgement from the company sender with Reply-To sales when enabled", async () => {
    mocks.env.ENQUIRY_ACK_ENABLED = true;
    await createWebsiteEnquiry(WebsiteEnquirySchema.parse(contact), undefined, {});
    expect(mocks.sendEmail).toHaveBeenNthCalledWith(2, expect.objectContaining({
      to: "asha@example.com",
      replyTo: "sales@compexsolution.com",
      idempotencyKey: "enquiry-ack/lead-1",
    }));
  });

  it("keeps the enquiry SENT when only the acknowledgement fails", async () => {
    mocks.env.ENQUIRY_ACK_ENABLED = true;
    mocks.sendEmail.mockResolvedValueOnce({ messageId: "m1" }).mockRejectedValueOnce(new Error("boom"));
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const result = await createWebsiteEnquiry(WebsiteEnquirySchema.parse(contact), undefined, {});
    expect(result.duplicate).toBe(false);
    expect(mocks.leadUpdate).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ notificationStatus: "SENT" }) }));
    expect(errorSpy.mock.calls.flat().join(" ")).not.toContain("asha@example.com");
    errorSpy.mockRestore();
  });

  it("waits for the acknowledgement send before returning", async () => {
    mocks.env.ENQUIRY_ACK_ENABLED = true;
    let resolveAck!: (value: { messageId: string }) => void;
    mocks.sendEmail
      .mockResolvedValueOnce({ messageId: "m1" })
      .mockImplementationOnce(() => new Promise((resolve) => { resolveAck = resolve; }));

    let completed = false;
    const resultPromise = createWebsiteEnquiry(WebsiteEnquirySchema.parse(contact), undefined, {})
      .then((result) => { completed = true; return result; });
    await vi.waitFor(() => expect(mocks.sendEmail).toHaveBeenCalledTimes(2));
    expect(completed).toBe(false);

    resolveAck({ messageId: "m2" });
    const result = await resultPromise;
    expect(result.duplicate).toBe(false);
    expect(completed).toBe(true);
    expect(mocks.sendEmail).toHaveBeenCalledTimes(2);
  });
});
