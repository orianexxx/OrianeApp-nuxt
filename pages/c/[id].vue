<template>
  <Chat
    :chat-id="chatId"
    :search-query="searchQuery"
    :search-type="searchType"
    :image-id="imageId"
    :video-id="videoId"
  />
</template>

<script setup lang="ts">
definePageMeta({
  middleware: ['auth'],
  layout: 'main',
});

const route = useRoute();
const chatId = Array.isArray(route.params.id)
  ? route.params.id[0]
  : route.params.id;

// Get search query from URL parameters
const searchQuery = computed(() => {
  return route.query.text as string || '';
});

// Get search type and image ID from URL parameters
const searchType = computed(() => {
  return (route.query.searchType as 'text' | 'image') || 'text';
});

const imageId = computed(() => {
  return route.query.imageId as string || '';
});

const videoId = computed(() => {
  return route.query.videoId as string || '';
});
</script>
