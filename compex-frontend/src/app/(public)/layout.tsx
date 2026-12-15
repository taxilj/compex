import PublicHeader from "@/components/layout/PublicHeader";
import PublicFooter from "@/components/layout/PublicFooter";
import ScrollProgress from "@/components/ui/ScrollProgress";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PublicHeader />
      <ScrollProgress />
      <main className="w-full pt-16 sm:pt-[6.25rem] lg:pt-[9.25rem]">{children}</main>
      <PublicFooter />
    </>
  );
}
