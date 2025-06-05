<template>
  <Home />
</template>

<script setup lang="ts">
definePageMeta({
  middleware: ['auth'],
  layout: 'main',
});
</script>
