import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import LegalPage, { type LegalSection } from "@/components/legal/LegalPage";

export const metadata: Metadata = pageMetadata({
  title: "Cookie Notice | Compex Solution",
  description: "Information about cookies and similar technologies used by Compex Solution.",
  path: "/cookie-notice",
});

const sections: LegalSection[] = [
  { title: "1. What cookies are", paragraphs: ["Cookies are small text files stored on your device by a website. Similar technologies can remember preferences, maintain secure sessions and help us understand how the website is used."] },
  { title: "2. How we use them", paragraphs: ["Compex uses cookies and similar technologies for the following purposes:"], bullets: ["Strictly necessary: account sessions, security controls, form protection and core navigation.", "Preferences: remembering choices that make the website easier to use.", "Measurement: understanding page performance and aggregate website usage when analytics are enabled."] },
  { title: "3. Your controls", paragraphs: ["You can control or delete cookies through your browser settings. Blocking strictly necessary cookies may prevent login, quote requests or other core features from working correctly. Where consent is required, optional cookies are enabled only after you make a choice."] },
  { title: "4. Third-party services", paragraphs: ["Some services used to operate the website may set their own cookies or receive limited technical information. Their processing is governed by their own notices. We do not use cookies to sell personal information."] },
  { title: "5. Updates and contact", paragraphs: ["We may update this notice when the technologies or legal requirements change. Questions about cookies can be sent to sales@compexsolution.com."] },
];

export default function CookieNoticePage() {
  return <LegalPage eyebrow="Legal" title="Cookie Notice" intro="A simple explanation of the cookies and similar technologies that support Compex Solution." updated="14 December 2026" sections={sections} />;
}
