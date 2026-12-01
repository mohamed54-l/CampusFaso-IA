import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  RotateCcw,
  Send,
  ShieldAlert,
} from "lucide-react";
import { HERO_CAMPUS_IMAGE } from "../data/defaultKnowledge";
import type { ChatMessage, KnowledgeBase } from "../types/knowledge";
import { MarkdownText } from "./MarkdownText";

interface AssistantHeroProps {
  knowledge: KnowledgeBase;
  externalPrompt?: { id: number; text: string } | null;
}

const QUICK_QUESTIONS = [
  {
    label: "Ouvrir mon compte CampusFaso",
    prompt:
      "Comment ouvrir mon compte sur CampusFaso (campusfaso.bf) et quelles pièces préparer ?",
  },
  {
    label: "Choisir ma filière",
    prompt:
      "Comment trouver et choisir une filière compatible avec ma série du Bac sur CampusFaso ?",
  },
  {
    label: "Dates et paiements",
    prompt:
      "Quelles sont les sessions de la campagne 2026-2027 et comment se font les paiements officiels ?",
  },
  {
    label: "Hébergement & Ordinateur-Étudiant",
    prompt:
      "Comment demander un hébergement universitaire et accéder au programme Un étudiant un ordinateur ?",
  },
  {
    label: "Contacts officiels",
    prompt:
      "Quels sont les numéros officiels, le numéro vert et les emails d'assistance de CampusFaso ?",
  },
];

const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "model",
  timestamp: "Accueil",
  text: "Bonjour ! Je suis **CampusFaso AI**, votre assistant d'information et d'orientation pour les études supérieures au Burkina Faso.\n\nPosez-moi une question sur l'ouverture de compte, le choix de filière selon votre série du Bac, les sessions d'orientation (DGES / MESRSI), le logement universitaire, l'ordinateur-étudiant ou le FONER.\n\n- Pour toute démarche officielle (dépôt de dossier, paiement, attestation), utilisez uniquement **https://campusfaso.bf/** ou le Numéro Vert **80 00 13 80**.",
};

export function AssistantHero({ knowledge, externalPrompt }: AssistantHeroProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);
  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const lastHandledPromptId = useRef<number | null>(null);

  useEffect(() => {
    if (messages.length > 1) {
      threadEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [messages]);

  const sendQuestion = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isStreaming) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
      timestamp: new Date().toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    const assistantId = `model-${Date.now() + 1}`;
    const placeholderMsg: ChatMessage = {
      id: assistantId,
      role: "model",
      text: "",
      timestamp: new Date().toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    const conversationHistory = [
      ...messages.filter((m) => m.id !== "welcome" && !m.error),
      userMsg,
    ].map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg, placeholderMsg]);
    setInput("");
    setIsStreaming(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: conversationHistory }),
      });

      if (!response.ok) {
        const errBody = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(
          errBody.error ||
            "Impossible de joindre l'assistant IA pour le moment. Vérifiez votre connexion ou appelez le 80 00 13 80.",
        );
      }

      if (!response.body) {
        throw new Error("Réponse vide reçue du serveur.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";

        for (const evt of events) {
          const line = evt.trim();
          if (!line.startsWith("data: ")) continue;
          const payload = JSON.parse(line.slice(6)) as {
            text?: string;
            error?: string;
            done?: boolean;
          };
          if (payload.error) {
            throw new Error(payload.error);
          }
          if (payload.text) {
            accumulated += payload.text;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, text: accumulated } : m,
              ),
            );
          }
        }
      }

      if (!accumulated.trim()) {
        throw new Error("L'assistant n'a pas renvoyé de réponse exploitable.");
      }
    } catch (err) {
      const errMsg =
        err instanceof Error ? err.message : "Erreur de communication avec le serveur.";
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                error: true,
                text: `${errMsg}\n\nPour toute assistance immédiate, consultez https://campusfaso.bf/ ou appelez le Numéro Vert **80 00 13 80**.`,
              }
            : m,
        ),
      );
    } finally {
      setIsStreaming(false);
    }
  };

  useEffect(() => {
    if (externalPrompt && externalPrompt.id !== lastHandledPromptId.current) {
      lastHandledPromptId.current = externalPrompt.id;
      void sendQuestion(externalPrompt.text);
    }
  });

  const handleReset = () => {
    if (isStreaming) return;
    setMessages([WELCOME_MESSAGE]);
    inputRef.current?.focus();
  };

  const bannerDates = knowledge.campaignDates.slice(0, 3);

  return (
    <section id="assistant" className="border-b border-stone-200 bg-white">
      {/* Top Hero Banner inspired by campusfaso.bf */}
      <div className="relative overflow-hidden bg-stone-900">
        {!heroImgError && (
          <img
            src={HERO_CAMPUS_IMAGE}
            alt="Étudiants sur un campus universitaire public au Burkina Faso"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgError(true)}
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-stone-950/90 via-stone-950/75 to-stone-950/60"
        />

        <div className="relative mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
          {/* Independent Positioning Notice */}
          <div className="mb-5 flex flex-col gap-2 rounded-xl border border-amber-300/40 bg-stone-950/75 px-4 py-2.5 text-xs sm:text-sm text-stone-100 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <ShieldAlert
                className="mt-0.5 h-4 w-4 shrink-0 text-[#FBD400]"
                aria-hidden="true"
              />
              <p className="leading-snug">
                <strong className="font-semibold text-white">Information importante :</strong>{" "}
                {knowledge.disclaimer}
              </p>
            </div>
            <a
              href="https://campusfaso.bf/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#FBD400] underline decoration-[#FBD400]/50 underline-offset-4 hover:text-amber-200 whitespace-nowrap shrink-0"
            >
              <span>Portail officiel</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            {/* Left Editorial Hero Statement (echoing campusfaso.bf banner copy + Gold CTA) */}
            <div className="lg:col-span-5">
              <p className="text-xs font-medium tracking-wide text-[#FBD400]">
                MESRSI · DGES · {knowledge.campaignTitle}
              </p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-4xl text-balance">
                Accède à la formation de ton choix
              </h1>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-stone-200">
                Bacheliers du Burkina Faso et d’ailleurs, posez vos questions à{" "}
                <strong className="font-semibold text-white">CampusFaso AI</strong> pour
                comprendre les procédures d’orientation, les filières, le logement et la vie
                estudiantine.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a
                  href="https://campusfaso.bf/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#FBD400] px-5 py-2.5 text-sm font-semibold text-stone-950 transition-colors hover:bg-[#eac500] whitespace-nowrap"
                >
                  <span>Ouvrir mon compte sur campusfaso.bf</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>

              <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-white/15 pt-4 text-xs text-stone-200">
                <div>
                  <dt className="text-stone-400">Publics accompagnés</dt>
                  <dd className="mt-0.5 font-medium text-white">
                    Nouveaux &amp; anciens bacheliers, étrangers, inscrits
                  </dd>
                </div>
                <div>
                  <dt className="text-stone-400">Numéro Vert officiel</dt>
                  <dd className="mt-0.5 font-mono text-sm font-semibold text-[#FBD400] tabular-nums">
                    {knowledge.contacts.tollFree}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Right Dominant Interactive Anchor: Central AI Chat Workspace */}
            <div className="flex flex-col rounded-2xl border border-stone-200 bg-white shadow-lg lg:col-span-7">
              <div className="flex flex-col gap-2.5 border-b border-stone-200 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base sm:text-lg font-bold tracking-tight text-stone-900">
                    Assistant IA CampusFaso &amp; Vie Estudiantine
                  </h2>
                  <p className="text-xs text-stone-500">
                    Réponses instantanées basées sur les informations officielles
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={isStreaming}
                  className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50 disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Nouvelle discussion</span>
                </button>
              </div>

              {/* Quick Question Buttons */}
              <div className="border-b border-stone-100 bg-stone-50 px-5 py-2.5">
                <p className="mb-1.5 text-xs font-medium text-stone-600">
                  Questions rapides
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_QUESTIONS.map((q) => (
                    <button
                      key={q.label}
                      type="button"
                      disabled={isStreaming}
                      onClick={() => void sendQuestion(q.prompt)}
                      className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-left text-xs font-medium text-stone-800 transition-colors hover:border-[#007A38] hover:bg-[#007A38]/5 hover:text-[#007A38] disabled:opacity-50"
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Message Thread */}
              <div
                aria-live="polite"
                data-testid="chat-thread"
                className="flex-1 space-y-3 overflow-y-auto px-5 py-3.5 max-h-[270px] min-h-[195px]"
              >
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.role === "user" ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`max-w-[92%] rounded-xl px-4 py-2.5 sm:max-w-[85%] ${
                        msg.role === "user"
                          ? "bg-[#007A38] text-white"
                          : msg.error
                            ? "border border-red-200 bg-red-50/70 text-stone-900"
                            : "border border-stone-200 bg-stone-50 text-stone-900"
                      }`}
                    >
                      {msg.role === "user" ? (
                        <p className="text-[15px] leading-relaxed whitespace-pre-wrap">
                          {msg.text}
                        </p>
                      ) : msg.text ? (
                        <div>
                          {msg.error && (
                            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-red-800">
                              <AlertCircle className="h-4 w-4" aria-hidden="true" />
                              <span>Avertissement service</span>
                            </div>
                          )}
                          <MarkdownText content={msg.text} />
                        </div>
                      ) : (
                        <p className="text-sm text-stone-500">
                          Analyse des informations officielles en cours...
                        </p>
                      )}
                    </div>
                    <span className="mt-1 px-1 text-[11px] text-stone-500 tabular-nums">
                      {msg.role === "user" ? "Vous" : "CampusFaso AI"} · {msg.timestamp}
                    </span>
                  </div>
                ))}
                <div ref={threadEndRef} />
              </div>

              {/* Chat Input Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendQuestion(input);
                }}
                className="border-t border-stone-200 p-3.5"
              >
                <label htmlFor="assistant-input" className="sr-only">
                  Posez votre question sur CampusFaso ou la vie universitaire
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    id="assistant-input"
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    disabled={isStreaming}
                    placeholder="Ex. : Quelles filières avec un Bac D ? Comment demander un logement ?"
                    className="min-h-[44px] flex-1 rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#007A38] focus:outline-none focus:ring-2 focus:ring-[#007A38]/20 disabled:bg-stone-50"
                  />
                  <button
                    type="submit"
                    disabled={isStreaming || !input.trim()}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#007A38] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#00632d] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <span>{isStreaming ? "Réponse..." : "Envoyer"}</span>
                    <Send className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Signature CampusFaso 3-Column Green + Gold Campaign Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3">
        {bannerDates.map((item, idx) => {
          const isGreen = idx === 0;
          return (
            <div
              key={item.id}
              className={`px-6 py-5 ${
                isGreen
                  ? "bg-[#007A38] text-white"
                  : idx === 1
                    ? "border-t border-black/10 bg-[#FBD400] text-stone-950 md:border-t-0 md:border-l"
                    : "border-t border-black/10 bg-[#F2CA00] text-stone-950 md:border-t-0 md:border-l"
              }`}
            >
              <p
                className={`text-xs font-semibold ${
                  isGreen ? "text-[#FBD400]" : "text-[#C81E28]"
                }`}
              >
                {knowledge.campaignTitle} · {item.session}
              </p>
              <p className="mt-1 text-sm font-semibold leading-snug">
                {item.label}
              </p>
              <p
                className={`mt-1 text-xs leading-relaxed tabular-nums ${
                  isGreen ? "text-white/95" : "text-stone-900"
                }`}
              >
                {item.period}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
