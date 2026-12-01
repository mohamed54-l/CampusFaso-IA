import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

interface HeaderProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  onOpenAdmin: () => void;
}

const NAV_ITEMS = [
  { id: "assistant", label: "Assistant IA" },
  { id: "rubriques", label: "Rubriques" },
  { id: "vie-etudiante", label: "Vie étudiante" },
  { id: "calendrier", label: "Calendrier" },
  { id: "administration", label: "Administration" },
];

export function Header({ activeSection, onNavigate, onOpenAdmin }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    if (id === "administration") {
      onOpenAdmin();
      return;
    }
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
        {/* Zone 1: Single-line Wordmark echoing CampusFaso tricolor typography */}
        <a
          href="#assistant"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick("assistant");
          }}
          className="font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#007A38]"
        >
          <span className="text-stone-900">CAMPUS</span>
          <span className="text-[#007A38]">FASO</span>{" "}
          <span className="text-[#C81E28]">AI</span>
        </a>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          aria-label="Navigation principale"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-stone-700"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#007A38] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#007A38] ${
                  isActive
                    ? "text-[#007A38] underline decoration-[#007A38] decoration-2 underline-offset-8"
                    : "hover:underline hover:decoration-stone-300 hover:underline-offset-8"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA in signature CampusFaso Gold (#FBD400) */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="https://campusfaso.bf/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#FBD400] px-4 py-2 text-xs sm:text-sm font-semibold text-stone-950 transition-colors hover:bg-[#eac500] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
          >
            <span>campusfaso.bf</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-50 lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Navigation mobile"
          className="border-t border-stone-200 bg-white px-4 py-3 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className="flex min-h-[44px] w-full items-center rounded-lg px-3 py-2 text-left text-sm font-medium text-stone-700 hover:bg-stone-50 hover:text-[#007A38]"
              >
                {item.label}
              </button>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
