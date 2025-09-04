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
  platform: string;
  video_code: string;
  video_id: string;
  video_url: string;
  thumbnail_url: string;
  duration: number;
  publish_date: string;
  caption: string;
  audio_title: string;
  audio_id: string;
  audio_url: string;
  nb_views: number;
  nb_likes: number;
  nb_comments: number;
  nb_shares: number;
  nb_saves: number;
  engagement_rate_per_views: number;
  engagement_rate_per_followers: number;
  location: string;
  account_id: string;
  account_username: string;
  account_profile_url: string;
  account_name: string;
  account_verified: boolean;
  account_follower_count: number;
  account_following_count: number;
  account_total_posts_count: number;
  account_bio: string;
  account_profile_picture_url: string;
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
