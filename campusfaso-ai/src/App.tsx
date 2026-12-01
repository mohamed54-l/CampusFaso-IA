import { useEffect, useState } from "react";
import { DEFAULT_KNOWLEDGE_BASE } from "./data/defaultKnowledge";
import type { KnowledgeBase } from "./types/knowledge";
import { Header } from "./components/Header";
import { AssistantHero } from "./components/AssistantHero";
import { RubriquesSection } from "./components/RubriquesSection";
import { StudentLifeSection } from "./components/StudentLifeSection";
import { CalendarContactsSection } from "./components/CalendarContactsSection";
import { AdminPanel } from "./components/AdminPanel";
import { Footer } from "./components/Footer";

export default function App() {
  const [knowledge, setKnowledge] = useState<KnowledgeBase>(DEFAULT_KNOWLEDGE_BASE);
  const [activeSection, setActiveSection] = useState<string>("assistant");
  const [adminOpen, setAdminOpen] = useState(false);
  const [externalPrompt, setExternalPrompt] = useState<{
    id: number;
    text: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/knowledge")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: KnowledgeBase | null) => {
        if (!cancelled && data) {
          setKnowledge(data);
        }
      })
      .catch(() => {
        // Keep seeded default knowledge base if initial fetch fails
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleAskAi = (question: string) => {
    setExternalPrompt({ id: Date.now(), text: question });
    scrollToSection("assistant");
  };

  return (
    <div className="min-h-screen bg-white text-stone-900">
      <Header
        activeSection={activeSection}
        onNavigate={scrollToSection}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <main>
        <AssistantHero knowledge={knowledge} externalPrompt={externalPrompt} />

        <RubriquesSection
          rubriques={knowledge.rubriques}
          onAskAi={handleAskAi}
        />

        <StudentLifeSection
          articles={knowledge.articles}
          faqs={knowledge.faqs}
          onAskAi={handleAskAi}
        />

        <CalendarContactsSection
          campaignTitle={knowledge.campaignTitle}
          dates={knowledge.campaignDates}
          contacts={knowledge.contacts}
        />
      </main>

      <Footer
        onNavigate={scrollToSection}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <AdminPanel
        isOpen={adminOpen}
        onClose={() => setAdminOpen(false)}
        knowledge={knowledge}
        onKnowledgeUpdated={(updated) => setKnowledge(updated)}
      />
    </div>
  );
}
