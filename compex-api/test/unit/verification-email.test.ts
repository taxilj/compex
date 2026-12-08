import { describe, it, expect } from "vitest";
import { accountSetupEmail, verificationEmail, verificationEmailText } from "../../src/lib/email.js";

describe("verificationEmail", () => {
  it("embeds the given base URL and token in the verification link", () => {
    const html = verificationEmail("abc123", "https://compex-frontend.vercel.app");
    expect(html).toContain("https://compex-frontend.vercel.app/verify-email?token=abc123");
    expect(html).toContain("Verify email address");
    expect(html).toContain("Compex Solution");
  });

  it("uses whatever base URL is passed in — no hardcoded fallback", () => {
    const html = verificationEmail("abc123", "https://compex-frontend.vercel.app");
    expect(html).not.toContain("localhost");
  });

  it("provides a plain-text alternative for mailbox clients and security scanners", () => {
    const text = verificationEmailText("abc/123", "https://qa.example.test/");
    expect(text).toContain("https://qa.example.test/verify-email?token=abc%2F123");
    expect(text).not.toContain("<html");
  });

  it("creates a one-time account-setup link from the configured frontend origin", () => {
    const html = accountSetupEmail("opaque-token", "https://qa.example.test");
    expect(html).toContain("https://qa.example.test/setup-account?token=opaque-token");
    expect(html).toContain("Set up account");
  });
});
