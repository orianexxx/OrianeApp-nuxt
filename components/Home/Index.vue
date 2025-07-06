<template>
  <UContainer class="pt-0 mt-0 items-center justify-center">
    <NuxtLayout name="header" />
    <div class="flex flex-col items-center justify-center w-full h-full">
      <h1 class="text-xl font-medium text-white dark:text-white mb-4 z-50">
        {{ $t('home.title') }}
      </h1>
      <div class="relative w-full max-w-[770px] h-fit">
        <HomeInputBox
          @search-started="onSearchStarted"
          @search-completed="onSearchCompleted"
          @search-error="onSearchError"
        />
      </div>
    </div>
  </UContainer>
</template>

<script setup lang="ts">
interface SearchResult {
  id: string;
  score: number;
  payload: Record<string, unknown>;
}

interface SearchStatus {
  type: 'loading' | 'success' | 'error' | null;
  query?: string;
  message?: string;
  results?: SearchResult[];
}

const searchStatus = ref<SearchStatus>({ type: null });

const onSearchStarted = (query: string) => {
  searchStatus.value = {
    type: 'loading',
    query,
  };
};

const onSearchCompleted = (results: SearchResult[]) => {
  searchStatus.value = {
    type: 'success',
    results,
  };

  // Clear status after a brief moment since we're navigating away
  setTimeout(() => {
    searchStatus.value = { type: null };
  }, 1000);
};

const onSearchError = (error: string) => {
  searchStatus.value = {
    type: 'error',
    message: error,
  };

  // Clear error after 5 seconds
  setTimeout(() => {
    searchStatus.value = { type: null };
  }, 5000);
};
</script>
