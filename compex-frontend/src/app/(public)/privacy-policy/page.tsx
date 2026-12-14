import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import LegalPage, { type LegalSection } from "@/components/legal/LegalPage";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy | Compex Solution",
  description: "How Compex Solution collects, uses, protects and retains information from website visitors and customers.",
  path: "/privacy-policy",
});

const sections: LegalSection[] = [
  { title: "1. Information we collect", paragraphs: ["We collect information you provide when you search for a part, submit a quote request, contact us, create an account or communicate with our team. This can include your name, company, email, phone number, delivery details, product requirements and account credentials.", "We also receive limited technical information such as browser type, device information, approximate location and security logs when you use the website."] },
  { title: "2. How we use information", paragraphs: ["We use information to respond to enquiries, source and quote components, process orders, provide account features, improve the catalogue and protect the website from fraud or abuse."], bullets: ["To communicate about requests, quotations, orders and service updates.", "To maintain supplier, product and transaction records needed to fulfil a request.", "To meet accounting, tax, legal and security obligations.", "To understand website performance and improve usability where analytics are enabled."] },
  { title: "3. Sharing and service providers", paragraphs: ["We share information only as needed to provide the requested service, such as with authorised distributors, logistics providers, payment providers, email providers, hosting providers and professional advisers. We do not sell personal information.", "Service providers are expected to protect information and use it only for the agreed purpose. We may disclose information where required by law or to protect our rights, customers and systems."] },
  { title: "4. Security and retention", paragraphs: ["We use access controls, encrypted transport, server-side validation, audit logging and other reasonable safeguards. No internet service can guarantee absolute security, so please protect your account credentials and notify us of suspected misuse.", "We retain information only as long as needed for the purpose collected, contractual and legal obligations, dispute resolution and legitimate business records."] },
  { title: "5. Your choices and contact", paragraphs: ["Depending on applicable law, you may request access, correction, deletion or a copy of personal information, or object to certain processing. We may need to verify your identity before completing a request.", "For privacy questions or requests, contact sales@compexsolution.com. We may update this policy when our practices or legal obligations change."] },
];

export default function PrivacyPolicyPage() {
  return <LegalPage eyebrow="Legal" title="Privacy Policy" intro="Your information is used to deliver reliable component sourcing and a secure customer experience." updated="14 December 2026" sections={sections} />;
}
