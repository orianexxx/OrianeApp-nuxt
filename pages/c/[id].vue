<template>
  <Chat
    :chat-id="chatId"
    :search-query="searchQuery"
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
</script>
