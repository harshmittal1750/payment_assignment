"use client";

export function AppFooter() {
  return (
    <footer className="mt-16 bg-ink text-canvas">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-16 sm:px-8">
        <h2 className="max-w-2xl text-3xl font-medium leading-tight tracking-[-0.02em] sm:text-4xl">
          We&rsquo;re always here when you need us.
        </h2>
        <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-4">
          <FooterColumn
            title="Product"
            links={[
              { label: "Pay", href: "#payment" },
              { label: "Test cards", href: "#test-cards" },
              { label: "History", href: "#history" },
            ]}
          />
          <FooterColumn
            title="Resources"
            links={[
              {
                label: "Mastercard test data",
                href: "https://developer.mastercard.com/unified-checkout-solutions/documentation/testing/test_data/",
                external: true,
              },
              {
                label: "Next.js docs",
                href: "https://nextjs.org/docs",
                external: true,
              },
            ]}
          />
          <FooterColumn
            title="Stack"
            links={[
              { label: "Next.js 16", href: "#" },
              { label: "TypeScript", href: "#" },
              { label: "Zustand", href: "#" },
              { label: "Tailwind v4", href: "#" },
            ]}
          />
          <FooterColumn
            title="Need help?"
            links={[
              { label: "Read the README", href: "#" },
              { label: "View source", href: "#" },
            ]}
          />
        </div>
        <div className="flex flex-col gap-4 border-t border-canvas/15 pt-6 text-xs text-canvas/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Pay — A simulated payment gateway.</p>
          <p className="font-mono uppercase tracking-[0.12em]">Sandbox · Not a real gateway</p>
        </div>
      </div>
    </footer>
  );
}

interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

function FooterColumn({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-canvas/60">
        {title}
      </h3>
      <ul className="flex flex-col gap-2">
        {links.map((link) => (
          <li key={link.label}>
            <a
              href={link.href}
              {...(link.external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              className="inline-flex items-center gap-1 text-canvas/90 hover:text-canvas"
            >
              {link.label}
              {link.external ? (
                <svg
                  aria-hidden
                  viewBox="0 0 12 12"
                  className="h-3 w-3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.6}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 9L9 3M5 3h4v4"
                  />
                </svg>
              ) : null}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
