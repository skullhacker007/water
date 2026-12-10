import {
  AiUnavailableError,
  type AiContext,
  type AiProvider,
} from '@platform/ai';

export type AiAllowlistField = keyof AiContext;

export interface AiContextSource {
  preferredLanguage?: 'en' | 'te' | 'both';
  dailyGoalMl?: number;
  todayTotalMl?: number;
  wakeTime?: string;
  bedTime?: string;
  // Intentionally excluded unless explicitly added to AiContext & allowlist:
  age?: number | null;
  sex?: string | null;
  weightKg?: number | null;
  heightCm?: number | null;
}

const ALLOWED_KEYS: ReadonlySet<AiAllowlistField> = new Set([
  'preferredLanguage',
  'dailyGoalMl',
  'todayTotalMl',
  'wakeTime',
  'bedTime',
]);

/**
 * Builds an AiContext strictly from the user-approved allowlist.
 * Raw health/profile fields are never included by default.
 */
export function buildAiContext(
  source: AiContextSource,
  allowlist: ReadonlyArray<AiAllowlistField>,
): AiContext {
  const ctx: AiContext = {};
  for (const field of allowlist) {
    if (!ALLOWED_KEYS.has(field)) {
      continue;
    }
    const val = source[field];
    if (val !== undefined) {
      (ctx as Record<string, unknown>)[field] = val;
    }
  }
  return ctx;
}

export async function askAiAssistant(input: {
  provider: AiProvider;
  consentGranted: boolean;
  prompt: string;
  source: AiContextSource;
  allowlist: ReadonlyArray<AiAllowlistField>;
  signal?: AbortSignal;
}): Promise<string> {
  if (!input.consentGranted) {
    throw new AiUnavailableError('Explicit user consent is required before using AI.');
  }
  const context = buildAiContext(input.source, input.allowlist);
  return input.provider.complete({ prompt: input.prompt, context }, input.signal);
}
