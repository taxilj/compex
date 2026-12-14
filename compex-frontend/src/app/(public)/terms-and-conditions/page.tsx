import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import LegalPage, { type LegalSection } from "@/components/legal/LegalPage";

export const metadata: Metadata = pageMetadata({
  title: "Terms and Conditions | Compex Solution",
  description: "Terms covering Compex Solution catalogue enquiries, quotations, orders, shipping, returns and payments.",
  path: "/terms-and-conditions",
});

const sections: LegalSection[] = [
  { title: "1. About these terms", paragraphs: ["These Terms and Conditions govern your use of the Compex Solution website and the sourcing, quotation and purchasing services we provide. By using the website or submitting a requirement, you agree to these terms."] },
  { title: "2. Catalogue information and quotations", paragraphs: ["Product availability, specifications, lead times and prices are indicative until confirmed in a written quotation. A quotation is valid for the period stated in it and may change when supplier availability, currency or freight conditions change.", "We aim to keep catalogue information accurate, but manufacturer and distributor data can change. Customers should confirm technical suitability, compliance and approved-vendor requirements before ordering."] },
  { title: "3. Orders and payment", paragraphs: ["An order becomes binding only after Compex confirms it in writing. Payment terms, taxes, freight, insurance and any applicable duties are stated in the quotation or order confirmation.", "Unless otherwise agreed in writing, payment is due according to the confirmed invoice terms. We may pause fulfilment where payment or required customer information is outstanding."] },
  { title: "4. Shipping, inspection and returns", paragraphs: ["Delivery dates are estimates based on supplier and carrier information. Customers should inspect shipments promptly and notify us of visible damage, shortages or incorrect items within the period stated in the order confirmation.", "Returns require prior written approval. Custom, programmed, cut, opened, non-cancellable or special-order items may not be returnable. Approved returns must be unused, traceable and packaged as instructed."] },
  { title: "5. Product use and liability", paragraphs: ["Customers are responsible for validating that a component is suitable for their design, operating environment and regulatory obligations. Components must not be used in life-critical or hazardous applications unless the applicable written agreement expressly permits it.", "To the maximum extent permitted by law, Compex is not liable for indirect, consequential or loss-of-profit damages arising from a quotation, order or website use."] },
  { title: "6. Contact", paragraphs: ["Questions about an order or these terms can be sent to sales@compexsolution.com. We may update these terms when our services or legal obligations change; the current version is published on this page."] },
];

export default function TermsAndConditionsPage() {
  return <LegalPage eyebrow="Legal" title="Terms and Conditions" intro="Clear terms for component sourcing, quotations, orders, shipping, returns and payment." updated="14 December 2026" sections={sections} />;
}
