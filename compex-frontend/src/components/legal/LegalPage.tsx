import Link from "next/link";

export type LegalSection = {
  title: string;
  paragraphs: string[];
  bullets?: string[];
};

export default function LegalPage({
  eyebrow,
  title,
  intro,
  updated,
  sections,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  updated: string;
  sections: LegalSection[];
}) {
  return (
    <div>
      <section className="bg-[#0B1F3A] px-4 py-16 text-white md:px-8 md:py-20">
        <div className="mx-auto max-w-[960px]">
          <nav className="mb-6 flex items-center gap-2 font-label-sm text-[#afc6ff]" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <span className="text-white">{title}</span>
          </nav>
          <p className="mb-4 font-label-md uppercase tracking-widest text-[#6ea4ff]">{eyebrow}</p>
          <h1 className="mb-5 font-display-lg">{title}</h1>
          <p className="max-w-3xl font-body-lg text-[#afc6ff]">{intro}</p>
          <p className="mt-5 font-body-sm text-[#afc6ff]/80">Last updated: {updated}</p>
        </div>
      </section>

      <article className="px-4 py-14 md:px-8 md:py-20">
        <div className="mx-auto max-w-[960px] space-y-10">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="mb-3 font-headline-md text-[#0B1F3A]">{section.title}</h2>
              <div className="space-y-3 font-body-md leading-7 text-[#44474d]">
                {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                {section.bullets && (
                  <ul className="list-disc space-y-2 pl-6">
                    {section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                  </ul>
                )}
              </div>
            </section>
          ))}
        </div>
      </article>
    </div>
  );
}
