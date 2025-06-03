<template>
  <UPage>
    <Home />
  </UPage>
</template>

<script setup lang="ts">
import Home from '@/components/Home/Home.vue'

definePageMeta({
  middleware: ['auth']
});
</script>
