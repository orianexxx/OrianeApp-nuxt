type LangCode = 'en' | 'es' | 'fr';

interface LangOption {
  value: LangCode;
  label: string;
  icon: string;
}

type LangOptions = LangOption[];

type ThemeMode = 'light' | 'dark' | 'system';
