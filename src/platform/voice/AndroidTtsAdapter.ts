import type { SpeechLanguage, SpeechPort } from './SpeechPort';

/**
 * TODO: Wire to Kotlin SpeechBridge (Android TextToSpeech) in Phase 4.
 */
export class AndroidTtsAdapter implements SpeechPort {
  async speak(_text: string, _lang: SpeechLanguage): Promise<void> {
    throw new Error('AndroidTtsAdapter.speak: not implemented');
  }

  stop(): void {
    // TODO: stop Android TTS utterance
  }

  async isAvailable(_lang: SpeechLanguage): Promise<boolean> {
    return false;
  }
}
