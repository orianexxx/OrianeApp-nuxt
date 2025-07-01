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
      
      <!-- Search status messages -->
      <div v-if="searchStatus" class="mt-4 max-w-[770px] w-full">
        <div 
          v-if="searchStatus.type === 'loading'" 
          class="text-center text-white/70"
        >
          <Icon name="i-hugeicons-loading-03" class="animate-spin mr-2" />
          Searching for "{{ searchStatus.query }}"...
        </div>
        <div 
          v-else-if="searchStatus.type === 'error'"
          class="bg-red-500/20 border border-red-500/50 rounded-lg p-3 text-red-200"
        >
          <Icon name="i-hugeicons-alert-triangle" class="mr-2" />
          {{ searchStatus.message }}
        </div>
      </div>
    </div>
  </UContainer>
</template>

<script setup lang="ts">
interface SearchResult {
  id: string;
  score: number;
  payload: Record<string, any>;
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
    query
  };
};

const onSearchCompleted = (results: SearchResult[]) => {
  searchStatus.value = {
    type: 'success',
    results
  };
  
  // Clear status after a brief moment since we're navigating away
  setTimeout(() => {
    searchStatus.value = { type: null };
  }, 1000);
};

const onSearchError = (error: string) => {
  searchStatus.value = {
    type: 'error',
    message: error
  };
  
  // Clear error after 5 seconds
  setTimeout(() => {
    searchStatus.value = { type: null };
  }, 5000);
};
</script>
