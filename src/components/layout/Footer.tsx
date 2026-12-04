import Link from "next/link";
import { AudioLines } from "lucide-react";
import { siteConfig } from "@/config/site";

const links = [
  { title: "Platform", items: [["Home", "/"], ["Daily challenges", "/play"], ["Leaderboards", "/leaderboards"], ["Seasons", "/seasons"], ["Hall of Fame", "/hall-of-fame"]] },
  { title: "Information", items: [["About Trackd", "/about"], ["Contact & Support", "/contact"], ["How to play", "/#how-to-play"]] },
  { title: "Legal", items: [["Privacy Policy", "/privacy"], ["Cookie Policy", "/cookies"], ["Terms of Service", "/terms"]] },
];

export default function Footer() {
  return (
    <footer className="mt-auto w-full border-t border-border">
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-8">
        <div className="flex flex-col gap-6 py-6 lg:flex-row lg:items-start lg:justify-between">
          <Link href="/" aria-label="Trackd home" className="inline-flex w-fit items-center gap-2 rounded focus-visible:outline-2 focus-visible:outline-primary">
            <AudioLines size={21} strokeWidth={2.5} className="text-primary" aria-hidden="true" />
            <span className="text-xl font-semibold lowercase tracking-tight">{siteConfig.name}</span>
          </Link>
          <div className="flex flex-wrap gap-x-8 gap-y-5">
            {links.map(({ title, items }) => (
              <nav key={title} aria-label={`Footer ${title}`}>
                <h2 className="text-xs font-semibold">{title}</h2>
                <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-2 lg:max-w-[220px]">
                  {items.map(([label, href]) => <li key={href}><Link href={href} className="rounded text-xs text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary">{label}</Link></li>)}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border py-4 text-xs text-muted">
          <span>© {siteConfig.copyrightYear} {siteConfig.name}. All rights reserved.</span>
          <span className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />Pre-release <span aria-hidden="true">·</span> v{siteConfig.version}</span>
        </div>
      </div>
    </footer>
  );
}
