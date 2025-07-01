<template>
  <UContainer class="min-h-screen">
    <NuxtLayout name="header">
      <div class="flex items-center justify-between p-4">
        <h1 class="text-white font-semibold">
          Text Search for "{{ searchQuery }}"
        </h1>
      </div>
    </NuxtLayout>

    <!-- Cool Loading Animation -->
    <div
      v-if="isSearching"
      class="flex flex-col items-center justify-center min-h-[60vh]"
    >
      <div class="relative">
        <!-- Main loader circle -->
        <div
          class="w-24 h-24 border-4 border-white/20 border-t-white rounded-full
            animate-spin"
        />

        <!-- Inner pulsing circle -->
        <div class="absolute inset-0 w-24 h-24 flex items-center justify-center">
          <div class="w-12 h-12 bg-white/10 rounded-full animate-pulse" />
        </div>

        <!-- Orbiting dots -->
        <div
          class="absolute inset-0 w-24 h-24 animate-spin"
          style="animation-duration: 3s;"
        >
          <div
            class="absolute w-2 h-2 bg-white rounded-full top-0 left-1/2 transform
            -translate-x-1/2"
          />
          <div
            class="absolute w-2 h-2 bg-white/60 rounded-full bottom-0 left-1/2 transform
              -translate-x-1/2"
          />
          <div
            class="absolute w-2 h-2 bg-white/40 rounded-full left-0 top-1/2 transform
            -translate-y-1/2"
          />
          <div
            class="absolute w-2 h-2 bg-white/80 rounded-full right-0 top-1/2 transform
            -translate-y-1/2"
          />
        </div>
      </div>

      <!-- Loading text -->
      <div class="mt-8 text-center">
        <h2 class="text-white text-2xl mb-2">
          Searching videos...
        </h2>
        <p class="text-white/60 animate-pulse">
          {{ loadingMessage }}
        </p>
      </div>
    </div>

    <!-- Search Results -->
    <ChatSearchResults
      v-else
      ref="searchResults"
      :query="searchQuery"
    />
  </UContainer>
</template>

<script setup lang="ts">
const props = defineProps<{
  chatId: string;
  searchQuery?: string;
}>();

const isSearching = ref(false);
const searchResults = ref();

// Loading messages that cycle
const loadingMessages = [
  'Analyzing video content...',
  'Processing frames...',
  'Finding the best matches...',
  'Almost there...',
];

const loadingMessage = ref(loadingMessages[0]);
let messageInterval: NodeJS.Timeout;

const startLoadingMessages = () => {
  let index = 0;
  messageInterval = setInterval(() => {
    index = (index + 1) % loadingMessages.length;
    loadingMessage.value = loadingMessages[index];
  }, 1500);
};

const stopLoadingMessages = () => {
  if (messageInterval) {
    clearInterval(messageInterval);
  }
};

// Auto-search when component mounts with search query
onMounted(async () => {
  console.log('Chat component mounted with searchQuery:', props.searchQuery);
  if (props.searchQuery) {
    console.log('Starting auto-search...');
    isSearching.value = true;
    startLoadingMessages();

    try {
      // Add a small delay for better UX
      await new Promise(resolve => setTimeout(resolve, 800));

      // Wait for the SearchResults component to be properly mounted
      await nextTick();

      console.log('Calling search on SearchResults component...');
      // The SearchResults component will handle the actual search
      if (searchResults.value?.search) {
        await searchResults.value.search(props.searchQuery);
        console.log('Search completed');
      } else {
        console.error('SearchResults component not ready or search method not found');
        // Try to call search directly if the component is not ready
        setTimeout(async () => {
          if (searchResults.value?.search) {
            await searchResults.value.search(props.searchQuery);
          }
        }, 100);
      }
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      isSearching.value = false;
      stopLoadingMessages();
    }
  }
});

// Watch for search query changes (if navigating with different search)
watch(() => props.searchQuery, async (newQuery) => {
  if (newQuery && !isSearching.value) {
    isSearching.value = true;
    startLoadingMessages();

    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      await searchResults.value?.search(newQuery);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      isSearching.value = false;
      stopLoadingMessages();
    }
  }
});

onBeforeUnmount(() => {
  stopLoadingMessages();
});
</script>
