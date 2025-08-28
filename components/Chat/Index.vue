<template>
  <UContainer class="min-h-screen">
    <!-- Search Header -->
    <NuxtLayout name="header">
      <ChatSearchHeader
        :search-query="searchQuery"
        :search-type="searchType"
        :is-searching="isSearching"
        :current-loading-message="currentLoadingMessage"
        :result-count="resultCount"
        :search-results="searchResults"
      />
    </NuxtLayout>

    <!-- Search Results Content -->
    <main
      role="main"
      aria-label="Search results"
      class="pt-8"
    >
      <div
        class="h-9 pl-12 w-full bg-gradient-to-r from-black/90 dark:from-white/90
          to-black/10 dark:to-white/10 bg-clip-text text-transparent"
      >
        <span v-show="resultCount">
          {{ resultCount }} {{ $t('chat.relevantResults') }}
        </span>
      </div>
      <ChatSearchResults
        ref="searchResults"
        :query="searchQuery"
        :search-type="searchType"
        :image-id="imageId"
        :video-id="videoId"
      />
    </main>
  </UContainer>
</template>

<script setup lang="ts">
const props = defineProps<{
  chatId: string;
  searchQuery?: string;
  searchType?: SearchType;
  imageId?: string;
  videoId?: string;
}>();

const { t: $t } = useI18n();

const isSearching = ref(false);
const searchResults = ref<SearchResults>();
const searchAbortController = ref<AbortController | null>(null);

// Initialize loading messages composable
const loadingMessages = useLoadingMessages();

// Computed properties for SearchHeader component
const currentLoadingMessage = computed(() => {
  return loadingMessages.currentMessage.value || $t('chat.searching');
});

const resultCount = computed(() => {
  return searchResults.value?.videos?.length || 0;
});

// Initialize search manager
const { executeSearch } = useSearchManager(
  searchResults,
  isSearching,
  loadingMessages.start,
  loadingMessages.stop,
);

// Enhanced search execution with abort support and deduplication
const executeSearchWithOptimization = async (params: SearchParams): Promise<void> => {
  // Abort any ongoing search
  if (searchAbortController.value) {
    searchAbortController.value.abort();
  }

  // Create new abort controller for this search
  searchAbortController.value = new AbortController();

  try {
    await executeSearch(params);
  } catch (error) {
    // Ignore aborted requests
    if (error instanceof Error && error.name !== 'AbortError') {
      throw error;
    }
  } finally {
    searchAbortController.value = null;
  }
};

// Reactive search parameters for optimization
const currentSearchParams = computed((): SearchParams => ({
  searchQuery: props.searchQuery,
  searchType: props.searchType,
  imageId: props.imageId,
  videoId: props.videoId,
}));

// Track previous search to avoid duplicate searches
const previousSearchParams = ref<SearchParams>({});

// Optimized search execution that prevents duplicates
const performOptimizedSearch = async (params: SearchParams): Promise<void> => {
  // Skip if search parameters haven't actually changed
  const paramsChanged = (
    params.searchQuery !== previousSearchParams.value.searchQuery
    || params.searchType !== previousSearchParams.value.searchType
    || params.imageId !== previousSearchParams.value.imageId
    || params.videoId !== previousSearchParams.value.videoId
  );

  if (!paramsChanged) {
    return;
  }

  // Check if we should perform a search at all
  const shouldSearch = (
    params.searchQuery?.trim()
    || (params.searchType === 'image' && params.imageId)
    || (params.searchType === 'video' && params.videoId)
  );

  if (!shouldSearch) {
    return;
  }

  // Update previous params before executing
  previousSearchParams.value = { ...params };

  // Execute search with optimization
  await executeSearchWithOptimization(params);
};

// Simple debounce implementation for search optimization
interface DebouncedFunction<T extends unknown[]> {
  (...args: T): void;
  cancel: () => void;
}

const createDebounce = <T extends unknown[]>(
  fn: (...args: T) => void | Promise<void>,
  delay: number,
): DebouncedFunction<T> => {
  let timeoutId: NodeJS.Timeout | null = null;

  const debounced: DebouncedFunction<T> = Object.assign(
    (...args: T) => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      timeoutId = setTimeout(() => {
        fn(...args);
        timeoutId = null;
      }, delay);
    },
    {
      cancel: () => {
        if (timeoutId) {
          clearTimeout(timeoutId);
          timeoutId = null;
        }
      },
    },
  );

  return debounced;
};

// Debounced search for rapid prop changes
const debouncedSearch = createDebounce(performOptimizedSearch, 150);

// Auto-search when component mounts
onMounted(async () => {
  await performOptimizedSearch(currentSearchParams.value);
});

// Optimized watcher that prevents unnecessary searches
watchEffect(() => {
  const params = currentSearchParams.value;

  // Only trigger search if component is mounted
  if (getCurrentInstance()?.isMounted) {
    debouncedSearch(params);
  }
});

// Comprehensive cleanup on component unmount
onBeforeUnmount(() => {
  // Stop loading messages
  loadingMessages.stop();

  // Abort any ongoing search requests
  if (searchAbortController.value) {
    searchAbortController.value.abort();
    searchAbortController.value = null;
  }

  // Cancel any pending debounced searches
  debouncedSearch.cancel();

  // Clear search state
  isSearching.value = false;
});
</script>
