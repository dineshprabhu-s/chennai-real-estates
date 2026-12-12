import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Minimal `.env` reader for the Playwright configuration.
 *
 * The Next.js app loads `.env.local`; end-to-end runs need a separate,
 * nonproduction target and a broker account, so those values live in
 * `.env.test.local` instead. Playwright does not load dotenv files itself, and
 * the project has no dotenv dependency, so this keeps the parsing explicit.
 */
export function loadTestEnv(): Record<string, string> {
  const envFile = resolve(process.cwd(), ".env.test.local");

  if (!existsSync(envFile)) {
    return {};
  }

  const result: Record<string, string> = {};

  for (const line of readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const separator = trimmed.indexOf("=");

    if (separator <= 0) {
      continue;
    }

    const key = trimmed.slice(0, separator).trim();
    let value = trimmed.slice(separator + 1).trim();

    const quoted =
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"));
    if (quoted && value.length >= 2) {
      value = value.slice(1, -1);
    }

    result[key] = value;
  }

  return result;
}

/** Reads a required test variable, failing with an actionable message. */
export function requireEnv(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(
      `Missing ${name}. Copy the end-to-end block from .env.example into .env.test.local and fill it in.`,
    );
  }

  return value;
}
