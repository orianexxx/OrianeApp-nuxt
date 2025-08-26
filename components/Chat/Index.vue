<template>
  <UContainer class="min-h-screen">
    <NuxtLayout name="header">
      <div class="flex items-center justify-between p-4">
        <div>
          <h1
            v-if="searchType === 'text'"
            class="font-semibold"
          >
            {{ $t('chat.header.textSearchFor', { searchQuery }) }}
          </h1>
          <h1
            v-if="searchType === 'image'"
            class="font-semibold"
          >
            <!-- <NuxtImg
            :src="imageId"
            class="w-10 h-10 rounded-full"
          /> -->
            {{ $t('chat.header.imageSearch') }}
          </h1>
          <h1
            v-if="searchType === 'video'"
            class="font-semibold"
          >
            {{ $t('chat.header.videoSearch') }}
          </h1>
        </div>
        <div>
          <ChatBtnDownloadSearch
            :search-type="searchType"
            :search-query="searchQuery"
            :video-results="searchResults"
          />
        </div>
      </div>
    </NuxtLayout>

    <ChatSearchResults
      ref="searchResults"
      :query="searchQuery"
      :search-type="searchType"
      :image-id="imageId"
      :video-id="videoId"
    />
  </UContainer>
</template>

<script setup lang="ts">
const props = defineProps<{
  chatId: string;
  searchQuery?: string;
  searchType?: 'text' | 'image' | 'video';
  imageId?: string;
  videoId?: string;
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

// Auto-search when component mounts with search query, image, or video
onMounted(async () => {
  if (
    props.searchQuery
    || (props.searchType === 'image' && props.imageId)
    || (props.searchType === 'video' && props.videoId)
  ) {
    isSearching.value = true;
    startLoadingMessages();

    try {
      // Add a small delay for better UX
      await new Promise(resolve => setTimeout(resolve, 800));

      // Wait for the SearchResults component to be properly mounted
      await nextTick();

      // The SearchResults component will handle the actual search
      if (searchResults.value?.search) {
        if (props.searchType === 'image' && props.imageId) {
          await searchResults.value.search('', 'image', props.imageId);
        } else if (props.searchType === 'video' && props.videoId) {
          await searchResults.value.search('', 'video', undefined, props.videoId);
        } else {
          await searchResults.value.search(props.searchQuery || '');
        }
      } else {
        console.warn('SearchResults component not ready, retrying...');
        // Try to call search directly if the component is not ready
        setTimeout(async () => {
          if (searchResults.value?.search) {
            if (props.searchType === 'image' && props.imageId) {
              await searchResults.value.search('', 'image', props.imageId);
            } else if (props.searchType === 'video' && props.videoId) {
              await searchResults.value.search('', 'video', undefined, props.videoId);
            } else {
              await searchResults.value.search(props.searchQuery || '');
            }
          } else {
            console.error('SearchResults component still not ready after retry');
          }
        }, 500); // Increased timeout to 500ms
      }
    } catch (error) {
      console.error('Search failed:', error);
      if (error instanceof Error && error.message.includes('429')) {
        console.error('Error 429');
        stopLoadingMessages();
      }
    } finally {
      isSearching.value = false;
      stopLoadingMessages();
    }
  }
});

// Watch for search query, image, or video changes (if navigating with different search)
watch(
  [
    () => props.searchQuery,
    () => props.searchType,
    () => props.imageId,
    () => props.videoId,
  ],
  async ([newQuery, newSearchType, newImageId, newVideoId]) => {
    if (
      newQuery
      || (newSearchType === 'image' && newImageId)
      || (newSearchType === 'video' && newVideoId)
    ) {
      if (!isSearching.value) {
        isSearching.value = true;
        startLoadingMessages();

        try {
          await new Promise(resolve => setTimeout(resolve, 800));
          if (newSearchType === 'image' && newImageId) {
            await searchResults.value?.search('', 'image', newImageId);
          } else if (newSearchType === 'video' && newVideoId) {
            await searchResults.value?.search('', 'video', undefined, newVideoId);
          } else {
            await searchResults.value?.search(newQuery || '');
          }
        } catch (error) {
          console.error('Search failed:', error);
        } finally {
          isSearching.value = false;
          stopLoadingMessages();
        }
      }
    }
  },
);

onBeforeUnmount(() => {
  stopLoadingMessages();
});
</script>
