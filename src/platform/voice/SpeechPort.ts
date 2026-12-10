export type SpeechLanguage = 'en' | 'te';

export interface SpeechPort {
  speak(text: string, lang: SpeechLanguage): Promise<void>;
  stop(): void;
  isAvailable(lang: SpeechLanguage): Promise<boolean>;
}
