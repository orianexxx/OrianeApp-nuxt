<template>
  <div
    class="w-full min-h-screen p-4 flex flex-col justify-center items-center"
  >
    <!-- Error state -->
    <ChatErrorState
      v-if="error"
      :error="error"
    />

    <!-- Loading skeleton -->
    <ChatSearchSkeleton
      v-if="isLoading"
      :skeleton-count="skeletonCount"
      :phone-width="phoneWidth"
      :phone-height="phoneHeight"
      :num-columns="numColumns"
    />

    <!-- Video results grid -->
    <div
      v-else-if="videos.length > 0"
      class="grid gap-4 justify-items-center transition-opacity duration-300"
      :style="gridStyles"
    >
      <div
        v-for="(video, index) in videos"
        :key="video.video_id"
        :style="{ transitionDelay: `${index * 100}ms` }"
      >
        <ChatVideoCard
          :video="video"
          :thumbnail-loading="thumbnailLoading[video.video_id] || false"
          :video-loading="videoLoading[video.video_id] || false"
          :should-load-video="shouldVideoLoad(video.video_id)"
          :phone-width="phoneWidth"
          :phone-height="phoneHeight"
          @video-load-start="onVideoLoadStart"
          @video-loaded="onVideoLoaded"
          @video-hover="onVideoHover"
          @video-unhover="onVideoUnhover"
          @thumbnail-error="onThumbnailError"
          @thumbnail-load="onThumbnailLoad"
        />
      </div>
    </div>

    <!-- No results -->
    <ChatEmptyState
      v-else-if="!isLoading && searchCompleted && videos.length === 0"
    />
  </div>
</template>

<script setup lang="ts">
const SEARCH_LIMIT = 200;

defineProps<{
  query?: string;
  searchType?: SearchType;
  imageId?: string;
  videoId?: string;
}>();

const { auth } = useStore();

const videos = ref<VideoResult[]>([]);
const visibleVideoCount = ref(0);
const isLoading = ref(false);
const error = ref<string | null>(null);
const searchCompleted = ref(false);
const thumbnailLoading = ref<Record<string, boolean>>({});
const videoLoading = ref<Record<string, boolean>>({});
const videoLoaded = ref<Record<string, boolean>>({});
const currentLoadingIndex = ref(0);
const loadingQueue = ref<string[]>([]);
const priorityVideoId = ref<string | null>(null);
const isLoadingPriorityVideo = ref(false);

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

// Watch for loading state changes
watch(isLoading, (newLoading) => {
  if (newLoading) {
    // Reset states when new search starts
    visibleVideoCount.value = 0;
    skeletonCount.value = numColumns.value * 2;
  }
});

// Simplified transition - no longer needed since we removed complex transitions
const startSynchronizedTransition = async () => {
  // Videos are shown immediately when loaded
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

  // Reset all loading states
  thumbnailLoading.value = {};
  videoLoading.value = {};
  videoLoaded.value = {};
  loadingQueue.value = [];
  currentLoadingIndex.value = 0;
  priorityVideoId.value = null;
  isLoadingPriorityVideo.value = false;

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
          limit: SEARCH_LIMIT,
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
          limit: SEARCH_LIMIT,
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
          limit: SEARCH_LIMIT,
        },
      });
    }

    // Set videos and initialize loading queue
    videos.value = response || [];

    // Initialize the sequential video loading system
    if (response && response.length > 0) {
      initializeVideoLoadingQueue(response);
    }
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : 'Failed to search videos';
    error.value = errorMessage;

    // Show user-friendly error notification
    const { chat: chatToasts } = useToasts();
    if (errorMessage.includes('429')) {
      chatToasts.searchRateLimited();
    } else if (errorMessage.includes('fetch') || errorMessage.includes('network')) {
      chatToasts.searchNetworkError();
    } else {
      chatToasts.searchFailed();
    }

    console.error('Failed to fetch videos:', err);
  } finally {
    isLoading.value = false;
    searchCompleted.value = true;
  }
};

// Sequential video loading functions
const shouldVideoLoad = (videoId: string): boolean => {
  // Priority video should always load
  if (videoId === priorityVideoId.value) {
    return true;
  }

  // For normal queue processing
  const videoIndex = loadingQueue.value.indexOf(videoId);
  return videoIndex !== -1 && videoIndex <= currentLoadingIndex.value;
};

const startNextVideoLoading = () => {
  if (currentLoadingIndex.value < loadingQueue.value.length - 1) {
    currentLoadingIndex.value++;
  }
};

const initializeVideoLoadingQueue = (videoList: VideoResult[]) => {
  const queue = videoList.map(v => v.video_id);
  loadingQueue.value = queue;
  currentLoadingIndex.value = 0; // Start with first video

  // Initialize states
  const thumbStates: Record<string, boolean> = {};
  const vidLoadingStates: Record<string, boolean> = {};
  const vidLoadedStates: Record<string, boolean> = {};

  videoList.forEach((video) => {
    thumbStates[video.video_id] = true;
    vidLoadingStates[video.video_id] = false;
    vidLoadedStates[video.video_id] = false;
  });

  thumbnailLoading.value = thumbStates;
  videoLoading.value = vidLoadingStates;
  videoLoaded.value = vidLoadedStates;
};

const onVideoLoadStart = (video: VideoResult) => {
  videoLoading.value[video.video_id] = true;
};

const onVideoLoaded = (video: VideoResult) => {
  videoLoading.value[video.video_id] = false;
  videoLoaded.value[video.video_id] = true;

  // If this was the priority video, clear priority state
  if (video.video_id === priorityVideoId.value) {
    priorityVideoId.value = null;
    isLoadingPriorityVideo.value = false;
  }

  // Start loading next video in queue
  startNextVideoLoading();
};

const onThumbnailError = (video: VideoResult) => {
  console.error('Thumbnail image loading error for video:', video.video_id);
  thumbnailLoading.value[video.video_id] = false;
};

const onThumbnailLoad = (video: VideoResult) => {
  thumbnailLoading.value[video.video_id] = false;
};

// Priority loading for hovered videos
const onVideoHover = (video: VideoResult) => {
  const videoId = video.video_id;

  // If video is already loaded or loading, do nothing
  if (videoLoaded.value[videoId] || videoLoading.value[videoId]) {
    return;
  }

  // Set as priority video if not already set
  if (!priorityVideoId.value && !isLoadingPriorityVideo.value) {
    priorityVideoId.value = videoId;
    isLoadingPriorityVideo.value = true;
  }
};

const onVideoUnhover = (_video: VideoResult) => {
  // Keep priority video loading even after unhover
  // This prevents interrupting the loading process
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
/* Card entrance animations */
.card-enter-enter-active {
  transition: all 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.card-enter-enter-from {
  opacity: 0;
  transform: translateY(20px) scale(0.9);
}

.card-enter-enter-to {
  opacity: 1;
  transform: translateY(0) scale(1);
}

/* Fade transition for main states */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
