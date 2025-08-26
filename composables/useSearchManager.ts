import type { Ref } from 'vue';

// Constants for search timing
const SEARCH_DELAY_MS = 800;
const COMPONENT_READY_RETRY_DELAY_MS = 500;
const MAX_RETRY_ATTEMPTS = 3;

export interface SearchParams {
  searchQuery?: string;
  searchType?: SearchType;
  imageId?: string;
  videoId?: string;
}

export interface SearchManagerReturn {
  executeSearch: (params: SearchParams) => Promise<void>;
}

export function useSearchManager(
  searchResultsRef: Ref<SearchResults | undefined>,
  isSearching: Ref<boolean>,
  startLoadingMessages: () => void,
  stopLoadingMessages: () => void,
): SearchManagerReturn {
  const { chat: chatToasts } = useToasts();
  const executeSearch = async (params: SearchParams): Promise<void> => {
    const { searchQuery, searchType, imageId, videoId } = params;

    // Check if we should perform a search
    if (
      !searchQuery?.trim()
      && !(searchType === 'image' && imageId)
      && !(searchType === 'video' && videoId)
    ) {
      return;
    }

    // Don't start a new search if already searching
    if (isSearching.value) {
      return;
    }

    isSearching.value = true;
    startLoadingMessages();

    try {
      // Add a small delay for better UX
      await new Promise(resolve => setTimeout(resolve, SEARCH_DELAY_MS));

      // Wait for the SearchResults component to be properly mounted
      await nextTick();

      // Attempt to call the search method with retry logic
      await performSearchWithRetry(params);
    } catch (error) {
      console.error('Search failed:', error);
      handleSearchError(error);
    } finally {
      isSearching.value = false;
      stopLoadingMessages();
    }
  };

  const performSearchCall = async (params: SearchParams): Promise<void> => {
    const { searchQuery, searchType, imageId, videoId } = params;
    const searchMethod = searchResultsRef.value?.search;

    if (!searchMethod) {
      throw new Error('SearchResults component not available');
    }

    if (searchType === 'image' && imageId) {
      await searchMethod('', 'image', imageId);
    } else if (searchType === 'video' && videoId) {
      await searchMethod('', 'video', undefined, videoId);
    } else {
      await searchMethod(searchQuery || '');
    }
  };

  const performSearchWithRetry = async (params: SearchParams): Promise<void> => {
    let lastError: SearchError | undefined;

    for (let attempt = 1; attempt <= MAX_RETRY_ATTEMPTS; attempt++) {
      try {
        await performSearchCall(params);
        return; // Success - exit retry loop
      } catch (error) {
        lastError = error as SearchError;

        if (attempt === MAX_RETRY_ATTEMPTS) {
          // Final attempt failed
          throw lastError;
        }

        // Wait before retrying with exponential backoff
        const delayMs = COMPONENT_READY_RETRY_DELAY_MS * Math.pow(2, attempt - 1);

        // Show retry notification for user awareness (only on first retry)
        if (attempt === 1) {
          chatToasts.searchRetrying();
        }

        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }
  };

  const handleSearchError = (error: unknown): void => {
    const searchError = error as SearchError;

    if (searchError.message?.includes('429') || searchError.statusCode === 429) {
      chatToasts.searchRateLimited();
      stopLoadingMessages();
    } else if (searchError.message?.includes('SearchResults component not available')) {
      chatToasts.searchComponentError();
    } else if (
      searchError.message?.includes('fetch')
      || searchError.message?.includes('network')
    ) {
      chatToasts.searchNetworkError();
    } else {
      // Generic search failure
      chatToasts.searchFailed();
    }

    // Still log to console for debugging purposes
    console.error('Search operation failed:', searchError.message || 'Unknown error');
  };

  return {
    executeSearch,
  };
}
