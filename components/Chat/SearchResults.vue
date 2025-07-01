<template>
  <div class="search-results-container bg-black min-h-screen p-4">
    <!-- Error state -->
    <div
      v-if="error"
      class="flex items-center justify-center h-64"
    >
      <p class="text-red-400">
        {{ error }}
      </p>
    </div>

    <!-- Results grid -->
    <div
      v-else-if="videos.length > 0"
      class="grid gap-4 justify-items-center"
      :style="gridStyles"
    >
      <div
        v-for="video in videos"
        :key="video.video_id"
        class="phone-container bg-black border border-white/20 rounded-2xl
          overflow-hidden shadow-lg"
        :style="phoneStyles"
      >
        <!-- Video display -->
        <div class="video-wrapper relative bg-neutral-800">
          <!-- Loading skeleton for thumbnail -->
          <div
            v-if="thumbnailLoading[video.video_id]"
            class="absolute inset-0 bg-neutral-700 animate-pulse flex items-center justify-center"
          >
            <div class="text-white/50 text-sm">
              Loading...
            </div>
          </div>

          <!-- Thumbnail (highest scored frame) -->
          <img
            v-show="!videoPlaying[video.video_id] && !thumbnailLoading[video.video_id]"
            :src="getVideoThumbnail(video)"
            :alt="`${video.video_id} thumbnail`"
            class="absolute inset-0 w-full h-full object-cover cursor-pointer"
            @click="playVideo(video)"
            @error="onThumbnailError(video)"
            @load="onThumbnailLoad(video)"
          >

          <!-- Play button overlay -->
          <div
            v-if="!videoPlaying[video.video_id] && !thumbnailLoading[video.video_id]"
            class="absolute inset-0 flex items-center justify-center cursor-pointer z-10"
            @click="playVideo(video)"
          >
            <div class="bg-black/50 rounded-full p-4 hover:bg-black/70 transition-colors">
              <svg
                class="w-8 h-8 text-white"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </div>

          <video
            v-show="videoPlaying[video.video_id]"
            :key="video.video_id"
            :src="video.video_path"
            :poster="getVideoThumbnail(video)"
            controls
            preload="metadata"
            muted
            playsinline
            class="w-full h-full object-cover"
            @loadstart="onVideoLoadStart"
            @error="onVideoError"
            @play="onVideoPlay(video)"
            @pause="onVideoPause(video)"
          />

          <!-- Video overlay info -->
          <div class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
            <div class="text-white text-xs space-y-1">
              <div class="flex justify-between">
                <span class="font-medium">{{ video.video_id.split('/')[0] }}</span>
                <span class="text-white/70">{{ video.max_score.toFixed(2) }}</span>
              </div>
              <div class="text-white/60">
                {{ video.frames.length }} frame{{ video.frames.length !== 1 ? 's' : '' }}
              </div>
            </div>
          </div>
        </div>

        <!-- Frame thumbnails -->
        <div class="frames-grid p-2 bg-neutral-900/50">
          <div class="grid grid-cols-3 gap-1">
            <div
              v-for="(frame, index) in video.frames.slice(0, 6)"
              :key="frame.id"
              class="relative group cursor-pointer h-12 bg-neutral-700 rounded overflow-hidden"
              @click="seekToFrame(video, frame)"
            >
              <!-- Frame loading skeleton -->
              <div
                v-if="frameLoading[frame.id]"
                class="absolute inset-0 bg-neutral-600 animate-pulse flex items-center justify-center"
              >
                <div class="w-3 h-3 bg-neutral-500 rounded-full animate-bounce" />
              </div>

              <img
                v-show="!frameLoading[frame.id]"
                :src="frame.frame_path"
                :alt="`Frame ${index + 1}`"
                class="w-full h-full object-cover group-hover:opacity-80 transition-opacity"
                @error="onFrameImageError(frame, $event)"
                @load="onFrameImageLoad(frame)"
              >

              <!-- Hover overlay -->
              <div class="absolute inset-0 bg-blue-500/20 opacity-0 group-hover:opacity-100 transition-opacity" />

              <!-- Score overlay -->
              <div class="absolute top-1 right-1 bg-black/80 text-white text-xs px-1 py-0.5 rounded text-[10px]">
                {{ frame.score.toFixed(2) }}
              </div>
            </div>
          </div>
          <div
            v-if="video.frames.length > 6"
            class="text-center mt-1"
          >
            <span class="text-white/50 text-xs">+{{ video.frames.length - 6 }} more frames</span>
          </div>
        </div>
      </div>
    </div>

    <!-- No results -->
    <div
      v-else
      class="flex items-center justify-center h-64"
    >
      <p class="text-white/70">
        No videos found for your search.
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Frame {
  id: string;
  score: number;
  frame_path: string;
  payload: {
    frame_second: number;
    [key: string]: any;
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

const props = defineProps<{
  query?: string;
}>();

const videos = ref<VideoResult[]>([]);
const isLoading = ref(false);
const error = ref<string | null>(null);
const videoPlaying = ref<Record<string, boolean>>({});
const frameLoading = ref<Record<string, boolean>>({});
const thumbnailLoading = ref<Record<string, boolean>>({});
const { auth } = useStore();

// Grid layout configuration
const numColumns = ref(3);
const phoneWidth = 250;
const phoneHeight = 445; // 16:9-ish aspect ratio for phone

const gridStyles = computed(() => ({
  gridTemplateColumns: `repeat(${numColumns.value}, ${phoneWidth}px)`,
  gap: '16px',
}));

const phoneStyles = computed(() => ({
  width: `${phoneWidth}px`,
  height: `${phoneHeight}px`,
}));

const fetchVideos = async (searchQuery: string) => {
  if (!searchQuery?.trim()) return;

  console.log('Starting search for:', searchQuery);
  isLoading.value = true;
  error.value = null;
  videos.value = []; // Clear previous results

  try {
    const response = await $fetch<VideoResult[]>('/api/core/search/text', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${auth.token.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: {
        prompt: searchQuery,
        limit: 50,
      },
    });

    console.log('Search response received:', response);
    console.log('Number of videos:', response?.length || 0);

    // Initialize video playing states
    const playingStates: Record<string, boolean> = {};
    const frameLoadingStates: Record<string, boolean> = {};
    const thumbLoadingStates: Record<string, boolean> = {};

    response?.forEach((video) => {
      playingStates[video.video_id] = false;
      thumbLoadingStates[video.video_id] = true;
      video.frames.forEach((frame) => {
        frameLoadingStates[frame.id] = true;
      });
    });

    videoPlaying.value = playingStates;
    frameLoading.value = frameLoadingStates;
    thumbnailLoading.value = thumbLoadingStates;
    videos.value = response || [];
  } catch (err: any) {
    console.error('Failed to fetch videos:', err);
    error.value = err.message || 'Failed to search videos';
  } finally {
    isLoading.value = false;
  }
};

const getVideoThumbnail = (video: VideoResult): string => {
  // Use the highest scored frame (first frame since they're sorted by score)
  return video.frames[0]?.frame_path || '';
};

const playVideo = (video: VideoResult) => {
  videoPlaying.value[video.video_id] = true;
  nextTick(() => {
    const videoElement = document.querySelector(`video[src="${video.video_path}"]`) as HTMLVideoElement;
    if (videoElement) {
      videoElement.play().catch((err) => {
        console.error('Error playing video:', err);
      });
    }
  });
};

const seekToFrame = (video: VideoResult, frame: Frame) => {
  // Ensure video is playing first
  if (!videoPlaying.value[video.video_id]) {
    playVideo(video);
  }

  setTimeout(() => {
    const videoElement = document.querySelector(`video[src="${video.video_path}"]`) as HTMLVideoElement;
    if (videoElement && frame.payload.frame_second) {
      videoElement.currentTime = frame.payload.frame_second;
      if (videoElement.paused) {
        videoElement.play().catch((err) => {
          console.error('Error playing video after seek:', err);
        });
      }
    }
  }, 100);
};

const onVideoLoadStart = () => {
  console.log('Video loading started');
};

const onVideoError = (event: Event) => {
  console.error('Video loading error:', event);
};

const onVideoPlay = (video: VideoResult) => {
  videoPlaying.value[video.video_id] = true;
};

const onVideoPause = (video: VideoResult) => {
  // Keep video playing state true even when paused
  // so the controls remain visible
};

const onThumbnailError = (video: VideoResult) => {
  console.error('Thumbnail image loading error for video:', video.video_id);
  thumbnailLoading.value[video.video_id] = false;
};

const onThumbnailLoad = (video: VideoResult) => {
  thumbnailLoading.value[video.video_id] = false;
};

const onFrameImageError = (frame: Frame, event: Event) => {
  console.error('Frame image loading error:', frame.id, event);
  console.log('Failed to load frame image:', frame.frame_path);
  frameLoading.value[frame.id] = false;
};

const onFrameImageLoad = (frame: Frame) => {
  frameLoading.value[frame.id] = false;
};

// Responsive columns
const updateColumns = () => {
  const width = window.innerWidth;
  if (width < 768) {
    numColumns.value = 1;
  } else if (width < 1200) {
    numColumns.value = 2;
  } else if (width < 1600) {
    numColumns.value = 3;
  } else {
    numColumns.value = 4;
  }
};

onMounted(() => {
  updateColumns();
  window.addEventListener('resize', updateColumns);
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateColumns);
});

// Expose search function for parent components
defineExpose({
  search: fetchVideos,
});
</script>

<style scoped>
.phone-container {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.phone-container:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
}

.video-wrapper {
  height: 350px; /* Most of the phone height for video */
  position: relative;
  overflow: hidden;
}

.frames-grid {
  height: 95px; /* Remaining height for frame thumbnails */
  overflow-y: auto;
}

.frames-grid::-webkit-scrollbar {
  width: 4px;
}

.frames-grid::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
}

.frames-grid::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.3);
  border-radius: 2px;
}

.frames-grid::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.5);
}

@media (max-width: 768px) {
  .search-results-container {
    padding: 8px;
  }
}
</style>
