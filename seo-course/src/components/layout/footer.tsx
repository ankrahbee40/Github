import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 font-bold text-lg mb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground text-sm font-bold">
                S
              </div>
              <span className="gradient-text">SEO 2026</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Master modern SEO with AI-powered strategies. From fundamentals to advanced techniques.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-3 text-sm">Course</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/modules" className="hover:text-foreground transition-colors">All Modules</Link></li>
              <li><Link href="/dashboard" className="hover:text-foreground transition-colors">Dashboard</Link></li>
              <li><Link href="/module/1/how-search-works" className="hover:text-foreground transition-colors">Get Started</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-3 text-sm">Resources</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/modules" className="hover:text-foreground transition-colors">SEO Checklist</Link></li>
              <li><Link href="/module/10/ai-content-tools" className="hover:text-foreground transition-colors">AI Tools Guide</Link></li>
              <li><Link href="/module/11/case-study-saas" className="hover:text-foreground transition-colors">Case Studies</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-3 text-sm">Sources</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Google Search Central</li>
              <li>Ahrefs / SEMrush</li>
              <li>Moz / Backlinko</li>
              <li>HubSpot</li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-border pt-8 text-center text-sm text-muted-foreground">
          <p>Built for learning. Content based on industry-leading SEO research and best practices.</p>
        </div>
      </div>
    </footer>
  );
}
