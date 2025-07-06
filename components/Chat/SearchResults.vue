<template>
  <div class="w-full min-h-screen p-4">
    <!-- Error state -->
    <ChatErrorState
      v-if="error"
      :error="error"
    />

    <!-- Loading skeleton -->
    <ChatSearchSkeleton
      v-else-if="isLoading"
      :phone-width="phoneWidth"
      :phone-height="phoneHeight"
      :num-columns="numColumns"
    />

    <!-- Results grid - simplified condition -->
    <div
      v-else-if="!isLoading && videos.length > 0"
      class="grid gap-4 justify-items-center results-grid"
      :style="gridStyles"
    >
      <TransitionGroup
        name="card-reveal"
        tag="div"
        class="contents"
        appear
      >
        <ChatVideoCard
          v-for="(video, index) in visibleVideos"
          :key="video.video_id"
          :video="video"
          :video-playing="videoPlaying[video.video_id] || false"
          :thumbnail-loading="thumbnailLoading[video.video_id] || false"
          :frame-loading="frameLoading"
          :phone-width="phoneWidth"
          :phone-height="phoneHeight"
          :data-index="index"
          class="card-item"
          @play="playVideo"
          @video-load-start="onVideoLoadStart"
          @video-error="onVideoError"
          @video-play="onVideoPlay"
          @video-pause="onVideoPause"
          @thumbnail-error="onThumbnailError"
          @thumbnail-load="onThumbnailLoad"
          @seek-to-frame="seekToFrame"
          @frame-error="onFrameImageError"
          @frame-load="onFrameImageLoad"
        />
      </TransitionGroup>
    </div>

    <!-- No results -->
    <ChatEmptyState v-else-if="!isLoading && searchCompleted && videos.length === 0" />
  </div>
</template>

<script setup lang="ts">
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

defineProps<{
  query?: string;
}>();

const videos = ref<VideoResult[]>([]);
const visibleVideoCount = ref(0);
const isLoading = ref(false);
const error = ref<string | null>(null);
const searchCompleted = ref(false);

// Add watchers for debugging
watch(videos, (newVideos) => {
  console.log('🎬 Videos state changed:', newVideos.length, 'videos');
  console.log('🎬 First video:', newVideos[0]);
}, { deep: true });

watch(isLoading, (newLoading) => {
  console.log('⏳ Loading state changed:', newLoading);
});

watch(searchCompleted, (newCompleted) => {
  console.log('✅ Search completed state changed:', newCompleted);
});

watch(error, (newError) => {
  console.log('❌ Error state changed:', newError);
});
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

// Debug computed to track current state
const debugState = computed(() => ({
  isLoading: isLoading.value,
  hasVideos: videos.value.length > 0,
  videoCount: videos.value.length,
  searchCompleted: searchCompleted.value,
  hasError: !!error.value,
  shouldShowSkeleton: isLoading.value,
  shouldShowResults: !isLoading.value && videos.value.length > 0,
  shouldShowEmpty: !isLoading.value
    && searchCompleted.value && videos.value.length === 0,
}));

watch(debugState, (newState) => {
  console.log('🐛 Debug state:', newState);
}, { deep: true });

// Computed property for staggered video reveal
const visibleVideos = computed(() => {
  return videos.value.slice(0, visibleVideoCount.value);
});

// Start staggered reveal when videos are loaded
watch(videos, async (newVideos) => {
  if (newVideos.length > 0 && !isLoading.value) {
    await startStaggeredReveal();
  }
});

const startStaggeredReveal = async () => {
  visibleVideoCount.value = 0;
  const totalVideos = videos.value.length;

  // Dynamic timing based on number of videos
  const baseDelay = 80; // Base delay in ms
  const maxDelay = 120; // Maximum delay for many videos
  const minDelay = 60; // Minimum delay for few videos

  // Calculate adaptive delay
  let revealDelay = baseDelay;
  if (totalVideos > 10) {
    revealDelay = Math.max(minDelay, baseDelay - (totalVideos - 10) * 2);
  } else if (totalVideos < 5) {
    revealDelay = Math.min(maxDelay, baseDelay + 20);
  }

  for (let i = 0; i < totalVideos; i++) {
    await new Promise(resolve => setTimeout(resolve, revealDelay));
    visibleVideoCount.value = i + 1;
  }
};

const fetchVideos = async (searchQuery: string) => {
  if (!searchQuery?.trim()) return;

  isLoading.value = true;
  error.value = null;
  searchCompleted.value = false;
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
  } catch (err: unknown) {
    console.error('Failed to fetch videos:', err);
    error.value = err instanceof Error ? err.message : 'Failed to search videos';
  } finally {
    isLoading.value = false;
    searchCompleted.value = true;
  }
};

const playVideo = (video: VideoResult) => {
  videoPlaying.value[video.video_id] = true;
  nextTick(() => {
    const videoElement = document.querySelector(
      `video[src="${video.video_path}"]`,
    ) as HTMLVideoElement;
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
    const videoElement = document.querySelector(
      `video[src="${video.video_path}"]`,
    ) as HTMLVideoElement;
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

const onVideoPause = () => {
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
/* Fade transition for main states */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Card animations */
.card-enter-active {
  animation: cardEnter 0.6s ease-out forwards;
}

.card-leave-active {
  animation: cardLeave 0.4s ease-in forwards;
}

.card-enter-from {
  opacity: 0;
  transform: translateY(20px) scale(0.95);
}

.card-leave-to {
  opacity: 0;
  transform: translateY(-20px) scale(0.95);
}

@keyframes cardEnter {
  0% {
    opacity: 0;
    transform: translateY(20px) scale(0.95);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes cardLeave {
  0% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
  100% {
    opacity: 0;
    transform: translateY(-20px) scale(0.95);
  }
}

/* Card reveal animations for staggered effect */
.card-reveal-enter-active {
  transition: all 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.card-reveal-leave-active {
  transition: all 0.3s ease-in;
}

.card-reveal-enter-from {
  opacity: 0;
  transform: translateY(30px) scale(0.9);
  filter: blur(4px);
}

.card-reveal-leave-to {
  opacity: 0;
  transform: translateY(-20px) scale(0.95);
}

/* Ensure card items have proper transitions */
.card-item {
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.card-item:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

/* Results grid */
.results-grid {
  position: relative;
}

/* Smooth appear animation for the grid container */
.results-grid.fade-enter-active {
  transition: opacity 0.4s ease;
}

.results-grid.fade-enter-from {
  opacity: 0;
}
</style>
