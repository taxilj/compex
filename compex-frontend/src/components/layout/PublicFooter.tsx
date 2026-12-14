import Link from "next/link";
import Image from "next/image";
import { Phone, Mail } from "lucide-react";
import {
  COMPANY_PHONE,
  COMPANY_PHONE_TEL_HREF,
  COMPANY_EMAIL,
  COMPANY_EMAIL_MAILTO_HREF,
  COMPANY_LEGAL_NAME,
  COMPANY_GSTIN,
  COMPANY_ADDRESS,
} from "@/lib/constants/contact";

const columns = [
  {
    heading: "Company",
    links: [
      { href: "/about", label: "About Us" },
      { href: "/case-studies", label: "Case Studies" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    heading: "Sourcing",
    links: [
      { href: "/sourcing", label: "How Sourcing Works" },
      { href: "/services", label: "Services" },
      { href: "/industries", label: "Industries We Serve" },
    ],
  },
  {
    heading: "Catalogue",
    links: [
      { href: "/products", label: "Search Components" },
      { href: "/categories", label: "Categories" },
      { href: "/manufacturers", label: "Manufacturers" },
      { href: "/resources", label: "Resources" },
    ],
  },
  {
    heading: "Tools",
    links: [
      { href: "/tools/bom", label: "BOM Sourcing" },
      { href: "/tools/rfq", label: "Request for Quote" },
      { href: "/tools/search-multiple", label: "Search Multiple MPNs" },
      { href: "/tools/calculators", label: "Engineering Calculators" },
    ],
  },
  {
    heading: "Account",
    links: [
      { href: "/request-quote", label: "Request a Quote" },
      { href: "/login", label: "Customer Login" },
      { href: "/register", label: "Create an Account" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { href: "/terms-and-conditions", label: "Terms & Conditions" },
      { href: "/privacy-policy", label: "Privacy Policy" },
      { href: "/cookie-notice", label: "Cookie Notice" },
    ],
  },
];

export default function PublicFooter() {
  return (
    <footer className="w-full bg-[#0B1F3A] text-[#afc6ff] py-14 mt-16">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8">
        <div className="grid grid-cols-2 md:grid-cols-8 gap-x-8 gap-y-10 pb-10 border-b border-white/10">
          <div className="col-span-2 md:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2.5 w-fit">
              <Image
                src="/compex-logo.jpeg"
                alt="Compex Solution"
                width={140}
                height={96}
                className="h-10 w-auto rounded-sm bg-white p-0.5"
              />
            </Link>
            <p className="font-body-sm max-w-xs space-y-1">
              <span className="block">Global Electronic Component Sourcing.</span>
              <span className="block">Delivered Across India.</span>
              <span className="block">Authentic components. Competitive pricing. Global sourcing. Local delivery.</span>
            </p>
            <address className="font-body-sm not-italic max-w-xs space-y-2">
              <p>{COMPANY_LEGAL_NAME}</p>
              <p>{COMPANY_ADDRESS}</p>
              <p>GSTIN: {COMPANY_GSTIN}</p>
            </address>
            <div className="space-y-2">
              <a href={COMPANY_PHONE_TEL_HREF} className="flex items-center gap-2 font-body-sm hover:text-white transition-colors w-fit">
                <Phone size={14} className="shrink-0" />
                {COMPANY_PHONE}
              </a>
              <a href={COMPANY_EMAIL_MAILTO_HREF} className="flex items-center gap-2 font-body-sm hover:text-white transition-colors w-fit">
                <Mail size={14} className="shrink-0" />
                {COMPANY_EMAIL}
              </a>
            </div>
          </div>
          {columns.map((col) => (
            <nav key={col.heading} className="space-y-3">
              <h5 className="font-mono-label text-white/70 uppercase tracking-wider text-xs">{col.heading}</h5>
              <ul className="flex flex-col gap-2">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="font-body-sm hover:text-white transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="pt-6 flex flex-col md:flex-row justify-between items-center gap-3">
          <p className="font-body-sm text-[#afc6ff]/70">© {new Date().getFullYear()} Compex Solution. All rights reserved.</p>
          <p className="font-mono-label text-[#afc6ff]/50 text-xs">Exact-MPN sourcing · Manufacturer-verified data</p>
        </div>
      </div>
    </footer>
  );
}
