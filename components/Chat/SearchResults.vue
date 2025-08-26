<template>
  <div class="w-full min-h-screen p-4 flex flex-col justify-center items-center">
    <!-- Error state -->
    <ChatErrorState
      v-if="error"
      :error="error"
    />

    <!-- Combined skeleton and results grid container -->
    <div
      v-if="isLoading || (!isLoading && videos.length > 0)"
      class="grid gap-4 justify-items-center results-grid"
      :style="gridStyles"
    >
      <!-- Skeleton cards with individual transition timing -->
      <div
        v-for="(_, index) in totalSlots"
        :key="`slot-${index}`"
        class="card-slot"
        :style="cardStyles"
      >
        <!-- Skeleton card -->
        <Transition
          name="skeleton-exit"
          appear
        >
          <div
            v-if="shouldShowSkeleton(index)"
            class="skeleton-card border border-black10 dark:border-white10 rounded-2xl
              overflow-hidden shadow-lg"
            :style="{ ...cardStyles, transitionDelay: `${index * 50}ms` }"
          >
            <!-- Video player skeleton -->
            <div
              class="relative bg-black10 dark:bg-white10"
              :style="videoSectionStyles"
            >
              <!-- Play button skeleton -->
              <div class="absolute inset-0 flex items-center justify-center">
                <div
                  class="bg-black10 dark:bg-white10 rounded-full opacity-80"
                  :style="playButtonStyles"
                />
              </div>
              <!-- Video loading shimmer -->
              <div class="absolute inset-0 shimmer" />
            </div>
            <!-- Frame grid skeleton -->
            <div class="p-2">
              <div
                class="grid gap-1"
                :style="frameGridStyles"
              >
                <div
                  v-for="j in frameCount"
                  :key="j"
                  class="bg-black10 dark:bg-white10 rounded-lg relative overflow-hidden"
                  :style="frameStyles"
                >
                  <div class="absolute inset-0 shimmer" />
                </div>
              </div>
            </div>
          </div>
        </Transition>

        <!-- Video card -->
        <Transition
          name="video-enter"
          appear
        >
          <ChatVideoCard
            v-if="shouldShowVideo(index)"
            :video="videos[index]"
            :video-playing="videoPlaying[videos[index]?.video_id] || false"
            :thumbnail-loading="thumbnailLoading[videos[index]?.video_id] || false"
            :frame-loading="frameLoading"
            :phone-width="phoneWidth"
            :phone-height="phoneHeight"
            class="card-item"
            :style="{ transitionDelay: `${index * 50}ms` }"
            @play="playVideo"
            @video-error="onVideoError"
            @video-play="onVideoPlay"
            @video-pause="onVideoPause"
            @thumbnail-error="onThumbnailError"
            @thumbnail-load="onThumbnailLoad"
            @seek-to-frame="seekToFrame"
            @frame-error="onFrameImageError"
            @frame-load="onFrameImageLoad"
          />
        </Transition>
      </div>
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
  searchType?: 'text' | 'image' | 'video';
  imageId?: string;
  videoId?: string;
}>();

const { auth } = useStore();

const videos = ref<VideoResult[]>([]);
const visibleVideoCount = ref(0);
const isLoading = ref(false);
const error = ref<string | null>(null);
const searchCompleted = ref(false);
const videoPlaying = ref<Record<string, boolean>>({});
const frameLoading = ref<Record<string, boolean>>({});
const thumbnailLoading = ref<Record<string, boolean>>({});

// Grid layout configuration
const numColumns = ref(3);
const phoneWidth = 250;
const phoneHeight = 445; // 16:9-ish aspect ratio for phone

// Skeleton transition state
const skeletonCount = ref(6); // Default number of skeleton cards

const gridStyles = computed(() => ({
  gridTemplateColumns: `repeat(${numColumns.value}, ${phoneWidth}px)`,
  gap: '16px',
}));

// Skeleton card styles
const cardStyles = computed(() => ({
  width: `${phoneWidth}px`,
  height: `${phoneHeight}px`,
}));

const videoSectionStyles = computed(() => ({
  height: '350px',
}));

const playButtonStyles = computed(() => ({
  width: '48px',
  height: '48px',
}));

const frameGridStyles = computed(() => ({
  gridTemplateColumns: 'repeat(3, 1fr)',
}));

const frameStyles = computed(() => ({
  aspectRatio: '16/9',
}));

const frameCount = 9;

// Sequential transition control
const transitionState = ref<'loading' | 'transitioning' | 'complete'>('loading');
const currentTransitionIndex = ref(0);

// Computed for total slots (max of skeletons or videos)
const totalSlots = computed(() => {
  if (isLoading.value) {
    return skeletonCount.value;
  }
  return Math.max(skeletonCount.value, videos.value.length);
});

// Functions to determine visibility of skeleton and video cards
const shouldShowSkeleton = (index: number) => {
  if (isLoading.value) {
    return index < skeletonCount.value;
  }
  // During transition, hide skeletons that have been replaced
  return index >= currentTransitionIndex.value && index < skeletonCount.value;
};

const shouldShowVideo = (index: number) => {
  if (isLoading.value) {
    return false;
  }
  // During transition, show videos that have been revealed
  return index < currentTransitionIndex.value && index < videos.value.length;
};

// Update skeleton count based on grid layout
watch(numColumns, (newColumns) => {
  skeletonCount.value = newColumns * 2; // 2 rows of skeleton cards
});

// Start synchronized skeleton-to-video transition when videos are loaded
watch(videos, async (newVideos) => {
  if (newVideos.length > 0 && !isLoading.value) {
    await startSynchronizedTransition();
  }
});

// Watch for loading state changes to manage skeleton visibility
watch(isLoading, (newLoading) => {
  if (newLoading) {
    // Reset states when new search starts
    visibleVideoCount.value = 0;
    skeletonCount.value = numColumns.value * 2;
    currentTransitionIndex.value = 0;
    transitionState.value = 'loading';
  }
});

// Synchronized skeleton-to-video transition
const startSynchronizedTransition = async () => {
  const totalVideos = videos.value.length;
  const totalSkeletons = skeletonCount.value;
  const maxCards = Math.max(totalVideos, totalSkeletons);

  // Set transition state
  transitionState.value = 'transitioning';
  currentTransitionIndex.value = 0;

  // Dynamic timing based on number of cards
  const baseDelay = 150; // Slightly slower for better visual effect
  const adaptiveDelay = Math.max(100, Math.min(200, baseDelay - (maxCards - 6) * 5));

  for (let i = 0; i < maxCards; i++) {
    // Update current transition index to trigger skeleton hide and video show
    currentTransitionIndex.value = i + 1;

    // Wait for next transition
    if (i < maxCards - 1) {
      await new Promise(resolve => setTimeout(resolve, adaptiveDelay));
    }
  }

  // Mark transition as complete
  transitionState.value = 'complete';
};

const fetchVideos = async (
  searchQuery: string,
  searchType: 'text' | 'image' | 'video' = 'text',
  imageId?: string,
  videoId?: string,
) => {
  if (!searchQuery?.trim() && searchType === 'text') return;
  if (!imageId && searchType === 'image') return;
  if (!videoId && searchType === 'video') return;

  isLoading.value = true;
  error.value = null;
  searchCompleted.value = false;
  videos.value = []; // Clear previous results

  try {
    let response: VideoResult[];

    if (searchType === 'image') {
      // Image search
      response = await $fetch<VideoResult[]>('/api/core/search/image', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${auth.token.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: {
          user_id: auth.user.id,
          image_id: imageId,
          limit: 50,
        },
      });
    } else if (searchType === 'video') {
      // Video search
      response = await $fetch<VideoResult[]>('/api/core/search/video', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${auth.token.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: {
          user_id: auth.user.id,
          video_id: videoId,
          limit: 50,
        },
      });
    } else {
      // Text search
      response = await $fetch<VideoResult[]>('/api/core/search/text', {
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
    }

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

// Expose search function and data for parent components
defineExpose({
  search: fetchVideos,
  videos,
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

/* Synchronized skeleton exit transition */
.skeleton-exit-enter-active,
.skeleton-exit-leave-active {
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.skeleton-exit-enter-from {
  opacity: 0;
  transform: translateY(10px) scale(0.98);
}

.skeleton-exit-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.95);
}

/* Synchronized video enter transition */
.video-enter-enter-active {
  transition: all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.video-enter-leave-active {
  transition: all 0.3s ease-in;
}

.video-enter-enter-from {
  opacity: 0;
  transform: translateY(20px) scale(0.9);
  filter: blur(2px);
}

.video-enter-leave-to {
  opacity: 0;
  transform: translateY(-15px) scale(0.95);
}

/* Skeleton card specific styles */
.skeleton-card {
  transition: all 0.3s ease;
}

/* Shimmer animation for skeleton cards */
.shimmer {
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0) 0%,
    rgba(255, 255, 255, 0.2) 20%,
    rgba(255, 255, 255, 0.5) 50%,
    rgba(255, 255, 255, 0.2) 80%,
    rgba(255, 255, 255, 0) 100%
  );
  animation: shimmer 2s infinite;
}

@keyframes shimmer {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}

/* Dark mode shimmer */
.dark .shimmer {
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0) 0%,
    rgba(255, 255, 255, 0.1) 20%,
    rgba(255, 255, 255, 0.2) 50%,
    rgba(255, 255, 255, 0.1) 80%,
    rgba(255, 255, 255, 0) 100%
  );
}

/* Card slot positioning for synchronized transition */
.card-slot {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
}

.card-slot > * {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}
</style>
