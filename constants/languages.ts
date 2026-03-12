export interface Language {
  code: string;
  name: string;
  speechCode: string;
  flag: string;
}

export const LANGUAGES: Language[] = [
  { code: "en", name: "English (US)", speechCode: "en-US", flag: "🇺🇸" },
  { code: "en-GB", name: "English (UK)", speechCode: "en-GB", flag: "🇬🇧" },
  { code: "es", name: "Spanish", speechCode: "es-ES", flag: "🇪🇸" },
  { code: "fr", name: "French", speechCode: "fr-FR", flag: "🇫🇷" },
  { code: "de", name: "German", speechCode: "de-DE", flag: "🇩🇪" },
  { code: "it", name: "Italian", speechCode: "it-IT", flag: "🇮🇹" },
  { code: "pt", name: "Portuguese", speechCode: "pt-PT", flag: "🇵🇹" },
  { code: "zh", name: "Chinese (Mandarin)", speechCode: "zh-CN", flag: "🇨🇳" },
  { code: "ja", name: "Japanese", speechCode: "ja-JP", flag: "🇯🇵" },
  { code: "ko", name: "Korean", speechCode: "ko-KR", flag: "🇰🇷" },
  { code: "ar", name: "Arabic", speechCode: "ar-SA", flag: "🇸🇦" },
  { code: "hi", name: "Hindi", speechCode: "hi-IN", flag: "🇮🇳" },
  { code: "ru", name: "Russian", speechCode: "ru-RU", flag: "🇷🇺" },
  { code: "nl", name: "Dutch", speechCode: "nl-NL", flag: "🇳🇱" },
  { code: "tr", name: "Turkish", speechCode: "tr-TR", flag: "🇹🇷" },
  { code: "vi", name: "Vietnamese", speechCode: "vi-VN", flag: "🇻🇳" },
  { code: "sv", name: "Swedish", speechCode: "sv-SE", flag: "🇸🇪" },
];

export const DEFAULT_LANGUAGE = LANGUAGES[0];
