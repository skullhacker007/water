import { AiUnavailableError, type AiContext, type AiProvider } from './AiProvider';

export class NoopAiProvider implements AiProvider {
  readonly id = 'none';

  async complete(
    _input: { prompt: string; context: AiContext },
    _signal?: AbortSignal,
  ): Promise<string> {
    throw new AiUnavailableError('AI assistant is disabled or unavailable.');
  }
}
