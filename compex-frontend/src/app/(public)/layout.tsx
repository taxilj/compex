import PublicHeader from "@/components/layout/PublicHeader";
import PublicFooter from "@/components/layout/PublicFooter";
import AmbientMotion from "@/components/ui/AmbientMotion";
import ScrollProgress from "@/components/ui/ScrollProgress";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AmbientMotion />
      <PublicHeader />
      <ScrollProgress />
      <main className="page-enter relative z-[1] w-full pt-16 sm:pt-[6.25rem] lg:pt-[9.25rem]">{children}</main>
      <div className="relative z-[1]"><PublicFooter /></div>
    </>
  );
}
