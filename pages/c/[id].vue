<template>
  <Chat :chat-id="chatId" />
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
</script>
