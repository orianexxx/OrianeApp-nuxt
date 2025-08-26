type LangCode = 'en' | 'es' | 'fr';

interface LangOption {
  value: LangCode;
  label: string;
  icon: string;
}

interface Debug {
  _debug: boolean;
}

type LangOptions = LangOption[];

type ThemeMode = 'light' | 'dark' | 'system';

type Pltaform = 'instagram' | 'tiktok' | 'youtube' | 'linkedin';
