import { describe, expect, it, vi } from "vitest";

vi.mock("../../src/config/env.js", () => ({
  env: {
    EMAIL_PROVIDER: "test",
    EMAIL_FROM: "info@compexsolution.com",
    NODE_ENV: "test",
  },
}));

vi.mock("../../src/lib/prisma.js", () => ({ prisma: {} }));

import { enquiryAcknowledgementEmail, enquiryAcknowledgementEmailText, websiteEnquiryEmail } from "../../src/lib/email.js";

describe("website enquiry email template", () => {
  it("uses the live Compex logo instead of a browser icon", () => {
    const notification = websiteEnquiryEmail({
      referenceNumber: "ENQ-2026-000001",
      source: "CONTACT",
      submittedAt: "2026-11-26T05:27:16.445Z",
      contactName: "Demo Buyer",
      companyName: "Demo Company",
      contactEmail: "buyer@example.com",
      message: "Please quote.",
      items: [],
      adminUrl: "https://www.compexsolution.com/admin/leads",
    });
    const acknowledgement = enquiryAcknowledgementEmail("Demo Buyer", "ENQ-2026-000001");

    for (const html of [notification, acknowledgement]) {
      expect(html).toContain('src="https://www.compexsolution.com/compex-logo.jpeg"');
      expect(html).toContain('alt="Compex Solution"');
    }
  });

  it("clearly identifies sales notifications as website enquiries", () => {
    const html = websiteEnquiryEmail({
      referenceNumber: "RFQ-2026-000002",
      source: "REQUEST_QUOTE",
      submittedAt: "2026-11-26T05:27:16.445Z",
      contactName: "Demo Buyer",
      companyName: "Demo Company",
      contactEmail: "buyer@example.com",
      message: "Please quote.",
      items: [{ mpn: "0008500113", manufacturer: "Molex", description: "Operating capacity: 20,000 m² per day", quantity: 10 }],
      adminUrl: "https://compex-frontend.vercel.app/admin/leads",
    });

    expect(html).toContain(">Origin</td>");
    expect(html).toContain("Compex website (compexsolution.com)");
    expect(html).toContain("Operating capacity: 20,000 m² per day");
  });

  it("renders a branded customer acknowledgement and plain-text fallback", () => {
    const html = enquiryAcknowledgementEmail("Buyer & Co", "RFQ-2026-000002");
    expect(html).toContain("Thanks for contacting us");
    expect(html).toContain("RFQ-2026-000002");
    expect(html).toContain("mailto:sales@compexsolution.com");

    const text = enquiryAcknowledgementEmailText("Buyer & Co", "RFQ-2026-000002");
    expect(text).toContain("Reference: RFQ-2026-000002");
    expect(text).not.toContain("<table");
  });
});
