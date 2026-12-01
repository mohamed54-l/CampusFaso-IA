import crypto from "crypto";
import fs from "fs";
import path from "path";

const DATA_DIR = path.resolve(process.cwd(), "data");
const ADMIN_AUTH_FILE = path.join(DATA_DIR, "admin-auth.json");

// Ephemeral in-memory fallback signing key if SESSION_SECRET is unset
const SESSION_SIGNING_SECRET =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString("hex");

interface StoredAdminAuth {
  salt: string;
  hash: string;
  claimedAt: string;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readStoredAdminAuth(): StoredAdminAuth | null {
  if (!fs.existsSync(ADMIN_AUTH_FILE)) return null;
  try {
    const raw = fs.readFileSync(ADMIN_AUTH_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<StoredAdminAuth>;
    if (typeof parsed.salt === "string" && typeof parsed.hash === "string") {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        claimedAt: parsed.claimedAt || new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function constantTimeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function getAdminAuthStatus(): {
  configured: boolean;
  mode: "env" | "claimed" | "unclaimed";
} {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass) {
    return { configured: true, mode: "env" };
  }
  const stored = readStoredAdminAuth();
  if (stored) {
    return { configured: true, mode: "claimed" };
  }
  return { configured: false, mode: "unclaimed" };
}

export function claimInitialAdminPasscode(passcode: string): {
  ok: boolean;
  error?: string;
} {
  const status = getAdminAuthStatus();
  if (status.mode === "env") {
    return {
      ok: false,
      error: "Un code d'accès administrateur est déjà défini côté serveur.",
    };
  }
  if (status.mode === "claimed") {
    return {
      ok: false,
      error: "L'accès administrateur a déjà été configuré. Connectez-vous.",
    };
  }
  const trimmed = passcode.trim();
  if (trimmed.length < 6) {
    return {
      ok: false,
      error: "Le mot de passe administrateur doit contenir au moins 6 caractères.",
    };
  }
  ensureDataDir();
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = hashPassword(trimmed, salt);
  const payload: StoredAdminAuth = {
    salt,
    hash,
    claimedAt: new Date().toISOString(),
  };
  const tmpPath = `${ADMIN_AUTH_FILE}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), "utf8");
  fs.renameSync(tmpPath, ADMIN_AUTH_FILE);
  return { ok: true };
}

export function verifyAdminPasscode(passcode: string): boolean {
  const trimmed = passcode.trim();
  if (!trimmed) return false;

  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass) {
    return constantTimeCompare(trimmed, envPass);
  }

  const stored = readStoredAdminAuth();
  if (!stored) return false;

  const computed = hashPassword(trimmed, stored.salt);
  return constantTimeCompare(computed, stored.hash);
}

export function createAdminSessionToken(): string {
  const expiresAt = Date.now() + 1000 * 60 * 60 * 12; // 12 hours
  const payload = Buffer.from(
    JSON.stringify({ role: "admin", exp: expiresAt }),
    "utf8",
  ).toString("base64url");
  const signature = crypto
    .createHmac("sha256", SESSION_SIGNING_SECRET)
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
}

export function verifyAdminSessionToken(authHeader?: string): boolean {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return false;
  const token = authHeader.slice("Bearer ".length).trim();
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, signature] = parts;
  const expectedSig = crypto
    .createHmac("sha256", SESSION_SIGNING_SECRET)
    .update(payload)
    .digest("base64url");
  if (!constantTimeCompare(signature, expectedSig)) return false;

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as { role?: string; exp?: number };
    return (
      decoded.role === "admin" &&
      typeof decoded.exp === "number" &&
      decoded.exp > Date.now()
    );
  } catch {
    return false;
  }
}
