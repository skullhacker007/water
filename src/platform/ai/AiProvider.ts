export interface AiContext {
  preferredLanguage?: 'en' | 'te' | 'both';
  dailyGoalMl?: number;
  todayTotalMl?: number;
  wakeTime?: string;
  bedTime?: string;
}

export class AiUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AiUnavailableError';
  }
}

export interface AiProvider {
  readonly id: string;
  complete(
    input: { prompt: string; context: AiContext },
    signal?: AbortSignal,
  ): Promise<string>;
}
