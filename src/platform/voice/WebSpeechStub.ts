import type { SpeechLanguage, SpeechPort } from './SpeechPort';

export class WebSpeechStub implements SpeechPort {
  async speak(_text: string, _lang: SpeechLanguage): Promise<void> {
    throw new Error('Voice synthesis is not available in preview.');
  }

  stop(): void {
    // No-op in preview
  }

  async isAvailable(_lang: SpeechLanguage): Promise<boolean> {
    return false;
  }
}
