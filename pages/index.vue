<template>
  <UPage>
    <UPageHeader
      title="Welcome to OrianeApp"
      description="Your AI-powered search platform"
    />
    <Home />
  </UPage>
</template>

<script setup lang="ts">
import Home from '@/components/Home/Home.vue'

definePageMeta({
  middleware: ['auth']
});
</script>
