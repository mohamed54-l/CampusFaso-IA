import "dotenv/config";
import express, { type Request, type Response, type NextFunction } from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { GoogleGenAI, ThinkingLevel, type GenerateContentResponse } from "@google/genai";
import { createServer as createViteServer } from "vite";
import {
  loadKnowledgeBase,
  resetKnowledgeBase,
  saveKnowledgeBase,
} from "./server/store";
import {
  claimInitialAdminPasscode,
  createAdminSessionToken,
  getAdminAuthStatus,
  verifyAdminPasscode,
  verifyAdminSessionToken,
} from "./server/auth";
import {
  buildAssistantSystemInstruction,
  isSafeHttpUrl,
  validateArticleInput,
  validateCampaignDateInput,
  validateFaqInput,
} from "./src/utils/knowledge";
import type {
  CampaignDate,
  FaqItem,
  StudentLifeArticle,
} from "./src/types/knowledge";

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!verifyAdminSessionToken(req.headers.authorization)) {
    res.status(401).json({
      error: "Session administrateur expirée ou non autorisée. Veuillez vous reconnecter.",
    });
    return;
  }
  next();
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  // Public knowledge base read endpoint
  app.get("/api/knowledge", (_req, res) => {
    const kb = loadKnowledgeBase();
    res.json(kb);
  });

  // Streaming Gemini AI Chat endpoint grounded in live KnowledgeBase
  app.post("/api/chat", async (req, res) => {
    const body = req.body as {
      messages?: Array<{ role?: string; text?: string }>;
    };
    const rawMessages = Array.isArray(body?.messages) ? body.messages : [];
    const sanitizedMessages = rawMessages
      .filter(
        (m) =>
          (m.role === "user" || m.role === "model") &&
          typeof m.text === "string" &&
          m.text.trim().length > 0,
      )
      .slice(-12)
      .map((m) => ({
        role: m.role as "user" | "model",
        parts: [{ text: m.text!.trim().slice(0, 2500) }],
      }));

    if (
      sanitizedMessages.length === 0 ||
      sanitizedMessages[sanitizedMessages.length - 1].role !== "user"
    ) {
      res.status(400).json({
        error: "Veuillez saisir une question valide avant d'envoyer votre message.",
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          "La clé API Gemini (GEMINI_API_KEY) n'est pas encore configurée sur le serveur. Vérifiez Settings > Secrets dans AI Studio.",
      });
      return;
    }

    const kb = loadKnowledgeBase();
    const systemInstruction = buildAssistantSystemInstruction(kb);

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");

    try {
      const stream = await ai.models.generateContentStream({
        model: "gemini-4-hydrogen",
        contents: sanitizedMessages,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      for await (const chunk of stream) {
        const part = chunk as GenerateContentResponse;
        if (part.text) {
          res.write(`data: ${JSON.stringify({ text: part.text })}\n\n`);
        }
      }
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Erreur inattendue lors de l'appel à l'assistant IA.";
      if (!res.headersSent) {
        res.status(502).json({ error: message });
      } else {
        res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
        res.end();
      }
    }
  });

  // Admin authentication endpoints
  app.get("/api/admin/status", (_req, res) => {
    res.json(getAdminAuthStatus());
  });

  app.post("/api/admin/claim", (req, res) => {
    const passcode = typeof req.body?.passcode === "string" ? req.body.passcode : "";
    const result = claimInitialAdminPasscode(passcode);
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }
    const token = createAdminSessionToken();
    res.json({ token, mode: "claimed" });
  });

  app.post("/api/admin/login", (req, res) => {
    const passcode = typeof req.body?.passcode === "string" ? req.body.passcode : "";
    if (!verifyAdminPasscode(passcode)) {
      res.status(401).json({ error: "Mot de passe administrateur incorrect." });
      return;
    }
    const token = createAdminSessionToken();
    res.json({ token });
  });

  // Protected Admin CRUD: FAQs
  app.post("/api/admin/faqs", requireAdmin, (req, res) => {
    const payload = req.body as Partial<FaqItem>;
    const validationError = validateFaqInput(payload);
    if (validationError) {
      res.status(400).json({ error: validationError });
      return;
    }
    const kb = loadKnowledgeBase();
    const newItem: FaqItem = {
      id: `faq-${crypto.randomUUID().slice(0, 8)}`,
      category: payload.category!.trim(),
      question: payload.question!.trim(),
      answer: payload.answer!.trim(),
      officialLink: payload.officialLink?.trim() || undefined,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    kb.faqs.unshift(newItem);
    saveKnowledgeBase(kb);
    res.status(201).json(kb);
  });

  app.put("/api/admin/faqs/:id", requireAdmin, (req, res) => {
    const payload = req.body as Partial<FaqItem>;
    const validationError = validateFaqInput(payload);
    if (validationError) {
      res.status(400).json({ error: validationError });
      return;
    }
    const kb = loadKnowledgeBase();
    const idx = kb.faqs.findIndex((f) => f.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: "FAQ introuvable." });
      return;
    }
    kb.faqs[idx] = {
      ...kb.faqs[idx],
      category: payload.category!.trim(),
      question: payload.question!.trim(),
      answer: payload.answer!.trim(),
      officialLink: payload.officialLink?.trim() || undefined,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    saveKnowledgeBase(kb);
    res.json(kb);
  });

  app.delete("/api/admin/faqs/:id", requireAdmin, (req, res) => {
    const kb = loadKnowledgeBase();
    const next = kb.faqs.filter((f) => f.id !== req.params.id);
    if (next.length === kb.faqs.length) {
      res.status(404).json({ error: "FAQ introuvable." });
      return;
    }
    kb.faqs = next;
    saveKnowledgeBase(kb);
    res.json(kb);
  });

  // Protected Admin CRUD: Campaign Dates
  app.post("/api/admin/dates", requireAdmin, (req, res) => {
    const payload = req.body as Partial<CampaignDate>;
    const validationError = validateCampaignDateInput(payload);
    if (validationError) {
      res.status(400).json({ error: validationError });
      return;
    }
    const kb = loadKnowledgeBase();
    const newItem: CampaignDate = {
      id: `date-${crypto.randomUUID().slice(0, 8)}`,
      session: payload.session!.trim(),
      label: payload.label!.trim(),
      period: payload.period!.trim(),
      audience: payload.audience!.trim(),
      status: payload.status!,
      note: (payload.note || "").trim(),
    };
    kb.campaignDates.push(newItem);
    saveKnowledgeBase(kb);
    res.status(201).json(kb);
  });

  app.put("/api/admin/dates/:id", requireAdmin, (req, res) => {
    const payload = req.body as Partial<CampaignDate>;
    const validationError = validateCampaignDateInput(payload);
    if (validationError) {
      res.status(400).json({ error: validationError });
      return;
    }
    const kb = loadKnowledgeBase();
    const idx = kb.campaignDates.findIndex((d) => d.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: "Date de campagne introuvable." });
      return;
    }
    kb.campaignDates[idx] = {
      ...kb.campaignDates[idx],
      session: payload.session!.trim(),
      label: payload.label!.trim(),
      period: payload.period!.trim(),
      audience: payload.audience!.trim(),
      status: payload.status!,
      note: (payload.note || "").trim(),
    };
    saveKnowledgeBase(kb);
    res.json(kb);
  });

  app.delete("/api/admin/dates/:id", requireAdmin, (req, res) => {
    const kb = loadKnowledgeBase();
    const next = kb.campaignDates.filter((d) => d.id !== req.params.id);
    if (next.length === kb.campaignDates.length) {
      res.status(404).json({ error: "Date de campagne introuvable." });
      return;
    }
    kb.campaignDates = next;
    saveKnowledgeBase(kb);
    res.json(kb);
  });

  // Protected Admin CRUD: Student Life Articles
  app.post("/api/admin/articles", requireAdmin, (req, res) => {
    const payload = req.body as Partial<StudentLifeArticle>;
    const validationError = validateArticleInput(payload);
    if (validationError) {
      res.status(400).json({ error: validationError });
      return;
    }
    const safeUrls = (payload.officialUrls || []).filter(
      (u) => u.label?.trim() && isSafeHttpUrl(u.url || ""),
    );
    const kb = loadKnowledgeBase();
    const newItem: StudentLifeArticle = {
      id: `art-${crypto.randomUUID().slice(0, 8)}`,
      theme: payload.theme!,
      title: payload.title!.trim(),
      summary: payload.summary!.trim(),
      readingMinutes: Math.max(1, Math.min(30, Number(payload.readingMinutes) || 4)),
      steps: (payload.steps || []).map((s) => s.trim()).filter(Boolean),
      checklist: (payload.checklist || []).map((c) => c.trim()).filter(Boolean),
      officialUrls:
        safeUrls.length > 0
          ? safeUrls
          : [{ label: "Portail CampusFaso", url: "https://campusfaso.bf/" }],
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    kb.articles.unshift(newItem);
    saveKnowledgeBase(kb);
    res.status(201).json(kb);
  });

  app.put("/api/admin/articles/:id", requireAdmin, (req, res) => {
    const payload = req.body as Partial<StudentLifeArticle>;
    const validationError = validateArticleInput(payload);
    if (validationError) {
      res.status(400).json({ error: validationError });
      return;
    }
    const kb = loadKnowledgeBase();
    const idx = kb.articles.findIndex((a) => a.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: "Fiche pratique introuvable." });
      return;
    }
    const safeUrls = (payload.officialUrls || []).filter(
      (u) => u.label?.trim() && isSafeHttpUrl(u.url || ""),
    );
    kb.articles[idx] = {
      ...kb.articles[idx],
      theme: payload.theme!,
      title: payload.title!.trim(),
      summary: payload.summary!.trim(),
      readingMinutes: Math.max(1, Math.min(30, Number(payload.readingMinutes) || 4)),
      steps: (payload.steps || []).map((s) => s.trim()).filter(Boolean),
      checklist: (payload.checklist || []).map((c) => c.trim()).filter(Boolean),
      officialUrls: safeUrls.length > 0 ? safeUrls : kb.articles[idx].officialUrls,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    saveKnowledgeBase(kb);
    res.json(kb);
  });

  app.delete("/api/admin/articles/:id", requireAdmin, (req, res) => {
    const kb = loadKnowledgeBase();
    const next = kb.articles.filter((a) => a.id !== req.params.id);
    if (next.length === kb.articles.length) {
      res.status(404).json({ error: "Fiche pratique introuvable." });
      return;
    }
    kb.articles = next;
    saveKnowledgeBase(kb);
    res.json(kb);
  });

  app.put("/api/admin/campaign-meta", requireAdmin, (req, res) => {
    const { campaignTitle } = req.body as { campaignTitle?: string };
    if (!campaignTitle?.trim()) {
      res.status(400).json({ error: "Le titre de la campagne est requis." });
      return;
    }
    const kb = loadKnowledgeBase();
    kb.campaignTitle = campaignTitle.trim();
    saveKnowledgeBase(kb);
    res.json(kb);
  });

  app.post("/api/admin/reset", requireAdmin, (_req, res) => {
    const kb = resetKnowledgeBase();
    res.json(kb);
  });

  // Vite dev middleware or static dist serving
  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexFile = path.join(distDir, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build non trouvé. Exécutez npm run build.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CampusFaso AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start CampusFaso AI server:", err);
  process.exit(1);
});
