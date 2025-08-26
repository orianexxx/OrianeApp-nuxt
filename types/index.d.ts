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

// Search related types
type SearchType = 'text' | 'image' | 'video';

interface Frame {
  id: string;
  score: number;
  frame_path: string;
  payload: {
    frame_second: number;
    [key: string]: unknown;
  };
}

interface VideoResult {
  video_id: string;
  avg_score: number;
  max_score: number;
  video_path: string;
  frames: Frame[];
  responsed_in: number;
}

// Search error types
interface SearchError extends Error {
  code?: string;
  statusCode?: number;
}

// Search component interface
interface SearchResults {
  search: (
    searchQuery: string,
    searchType?: SearchType,
    imageId?: string,
    videoId?: string
  ) => Promise<void>;
  videos: VideoResult[];
}
