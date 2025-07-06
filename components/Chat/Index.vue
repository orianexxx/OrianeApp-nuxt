<template>
  <UContainer class="min-h-screen">
    <NuxtLayout name="header">
      <div class="flex items-center justify-between p-4">
        <h1 class="font-semibold">
          Text Search for "{{ searchQuery }}"
        </h1>
      </div>
    </NuxtLayout>

    <ChatSearchResults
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
