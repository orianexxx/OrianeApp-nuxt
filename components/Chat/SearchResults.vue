<template>
  <div
    class="w-full flex flex-col justify-center"
  >
    <!-- Error state -->
    <ChatErrorState
      v-if="error"
      :error="error"
    />

    <!-- Loading skeleton -->
    <ChatSearchSkeleton
      v-if="isLoading"
      :phone-width="phoneWidth"
      :phone-height="phoneHeight"
    />

    <!-- Video results grid -->
    <div
      v-else-if="displayedVideos.length > 0"
      class="flex flex-wrap gap-4 justify-center transition-opacity duration-300"
      :style="gridStyles"
    >
      <div
        v-for="(video, index) in displayedVideos"
        :key="video.video_id"
        :style="{ transitionDelay: `${index * 100}ms` }"
      >
        <ChatVideoCard
          :video="video"
          :thumbnail-loading="thumbnailLoading[video.video_id] || false"
          :video-loading="videoLoading[video.video_id] || false"
          :should-load-video="shouldVideoLoad(video.video_id)"
          :is-playing="currentlyPlayingVideoId === video.video_id"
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

      <!-- Infinite scroll trigger -->
      <div
        v-if="hasMoreVideos"
        ref="scrollTrigger"
        class="w-full h-20 flex justify-center items-center"
      >
        <div
          v-if="isLoadingMore"
          class="flex items-center gap-2 text-gray-500"
        >
          <div
            class="animate-spin rounded-full h-5 w-5 border-2
              border-black10 border-t-black10 dark:border-white10
              dark:border-t-white10"
          />
          <span>Loading more videos...</span>
        </div>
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
const displayedVideos = ref<VideoResult[]>([]);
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
const currentlyPlayingVideoId = ref<string | null>(null);

// Pagination state
const videosPerPage = 12;
const currentPage = ref(0);
const isLoadingMore = ref(false);

// Infinite scroll
const scrollTrigger = ref<HTMLElement | null>(null);
const intersectionObserver = ref<IntersectionObserver | null>(null);

// Computed properties for pagination
const hasMoreVideos = computed(() => {
  return videos.value.length > displayedVideos.value.length;
});

// Grid layout configuration
const numColumns = ref(3);
const phoneWidth = 144;
const phoneHeight = 256; // 16:9-ish aspect ratio for phone

const gridStyles = computed(() => ({
  // Flex wrap will naturally create responsive columns based on item width
}));

// Pagination functions
const updateDisplayedVideos = () => {
  const endIndex = (currentPage.value + 1) * videosPerPage;
  displayedVideos.value = videos.value.slice(0, endIndex);
};

const loadMoreVideos = async () => {
  if (!hasMoreVideos.value || isLoadingMore.value) return;

  isLoadingMore.value = true;

  // Simulate loading delay for better UX (shorter for infinite scroll)
  await new Promise(resolve => setTimeout(resolve, 150));

  const previousLength = displayedVideos.value.length;
  currentPage.value++;
  updateDisplayedVideos();

  // Update loading queue with new videos
  const newVideos = displayedVideos.value.slice(previousLength);
  if (newVideos.length > 0) {
    // Add new video IDs to loading queue
    const newVideoIds = newVideos.map(v => v.video_id);
    loadingQueue.value.push(...newVideoIds);

    // Initialize states for new videos
    newVideos.forEach((video) => {
      thumbnailLoading.value[video.video_id] = true;
      videoLoading.value[video.video_id] = false;
      videoLoaded.value[video.video_id] = false;
    });
  }

  isLoadingMore.value = false;
};

// Infinite scroll functions
const setupInfiniteScroll = () => {
  if (intersectionObserver.value) {
    intersectionObserver.value.disconnect();
  }

  intersectionObserver.value = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (entry.isIntersecting && hasMoreVideos.value && !isLoadingMore.value) {
        loadMoreVideos();
      }
    },
    {
      root: null,
      rootMargin: '100px', // Load when 100px before reaching the element
      threshold: 0,
    },
  );

  if (scrollTrigger.value) {
    intersectionObserver.value.observe(scrollTrigger.value);
  }
};

const cleanupInfiniteScroll = () => {
  if (intersectionObserver.value) {
    intersectionObserver.value.disconnect();
    intersectionObserver.value = null;
  }
};

const resetPagination = () => {
  currentPage.value = 0;
  displayedVideos.value = [];
  isLoadingMore.value = false;
  cleanupInfiniteScroll();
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

  // Reset pagination
  resetPagination();

  // Reset all loading states
  thumbnailLoading.value = {};
  videoLoading.value = {};
  videoLoaded.value = {};
  loadingQueue.value = [];
  currentLoadingIndex.value = 0;
  priorityVideoId.value = null;
  isLoadingPriorityVideo.value = false;
  currentlyPlayingVideoId.value = null; // Stop any playing video

  try {
    let response: VideoResult[];

    if (searchType === 'image') {
      // Image search
      const imageResponse = await $fetch<{ success: boolean; data: VideoResult[] }>(
        '/api/core/search/image',
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${auth.token.accessToken}`,
            'Content-Type': 'application/json',
          },
          body: {
            image_id: imageId,
            limit: SEARCH_LIMIT,
          },
        },
      );
      response = imageResponse.data;
    } else if (searchType === 'video') {
      // Video search
      const videoResponse = await $fetch<{ success: boolean; data: VideoResult[] }>(
        '/api/core/search/video',
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${auth.token.accessToken}`,
            'Content-Type': 'application/json',
          },
          body: {
            video_id: videoId,
            limit: SEARCH_LIMIT,
          },
        },
      );
      response = videoResponse.data;
    } else {
      // Text search
      const textResponse = await $fetch<{ success: boolean; data: VideoResult[] }>(
        '/api/core/search/text',
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${auth.token.accessToken}`,
            'Content-Type': 'application/json',
          },
          body: {
            prompt: searchQuery,
            limit: SEARCH_LIMIT,
          },
        },
      );
      response = textResponse.data;
    }

    // Debug logging to understand response structure
    console.log('Search response:', response);
    console.log('Response type:', typeof response);
    console.log('Response length:', Array.isArray(response) ? response.length : 'not array');

    // Set videos and initialize pagination
    videos.value = response || [];

    // Initialize displayed videos with first page
    if (videos.value.length > 0) {
      updateDisplayedVideos();
      initializeVideoLoadingQueue(displayedVideos.value);

      // Setup infinite scroll after videos are displayed
      nextTick(() => {
        setupInfiniteScroll();
      });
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

const advanceSequentialLoading = () => {
  // Skip any videos that are already loaded (from priority loading)
  while (currentLoadingIndex.value < loadingQueue.value.length - 1) {
    currentLoadingIndex.value++;
    const nextVideoId = loadingQueue.value[currentLoadingIndex.value];

    // If the next video in sequence isn't loaded yet, we found our next target
    if (!videoLoaded.value[nextVideoId]) {
      break;
    }
    // If it's already loaded, continue to the next one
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

  // Continue with sequential loading
  // Check if the loaded video is the one we're currently supposed to be loading
  if (loadingQueue.value[currentLoadingIndex.value] === video.video_id) {
    // Move to next video in sequence, skipping any already loaded videos
    advanceSequentialLoading();
  }
  // If it was a priority video, sequential loading continues independently
};

const onThumbnailError = (video: VideoResult) => {
  console.error('Thumbnail image loading error for video:', video.video_id);
  thumbnailLoading.value[video.video_id] = false;
};

const onThumbnailLoad = (video: VideoResult) => {
  thumbnailLoading.value[video.video_id] = false;
};

// Priority loading and playback management for hovered videos
const onVideoHover = (video: VideoResult) => {
  const videoId = video.video_id;

  // Start playing this video (stops any other playing video)
  currentlyPlayingVideoId.value = videoId;

  // If video is already loaded or loading, no need to prioritize loading
  if (videoLoaded.value[videoId] || videoLoading.value[videoId]) {
    return;
  }

  // Don't reorder queue - just set as priority for parallel loading
  // Sequential loading continues in background while priority video loads immediately
  if (!priorityVideoId.value && !isLoadingPriorityVideo.value) {
    priorityVideoId.value = videoId;
    isLoadingPriorityVideo.value = true;
  }
};

const onVideoUnhover = (_video: VideoResult) => {
  // Stop all video playback when no video is hovered
  currentlyPlayingVideoId.value = null;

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
  cleanupInfiniteScroll();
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
