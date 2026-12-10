import { AiUnavailableError, type AiContext, type AiProvider } from './AiProvider';

/**
 * Example AI adapter for Gemini.
 * TODO: Wire user-supplied API key from Android Keystore-backed storage in Phase 5.
 */
export class GeminiAdapter implements AiProvider {
  readonly id = 'gemini';

  async complete(
    _input: { prompt: string; context: AiContext },
    _signal?: AbortSignal,
  ): Promise<string> {
    throw new AiUnavailableError('GeminiAdapter: not implemented (TODO)');
  }
}
