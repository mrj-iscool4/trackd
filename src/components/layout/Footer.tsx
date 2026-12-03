import { siteConfig } from "@/config/site";

export default function Footer() {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 text-xs text-subtle sm:px-8">
      <span>
        © {siteConfig.copyrightYear} {siteConfig.name}
      </span>

      <div className="flex items-center gap-5">
        <span>Pre-release</span>
        <span>v{siteConfig.version}</span>
      </div>
    </footer>
  );
}