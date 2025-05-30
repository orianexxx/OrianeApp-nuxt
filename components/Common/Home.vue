<template>
  <div class="flex flex-col items-center justify-center min-h-[70vh] w-full relative z-10">
    <h1 class="text-4xl font-bold text-white mb-6 drop-shadow-lg">Find videos</h1>
    <div class="w-full max-w-2xl">
      <UCard class="bg-black/60 backdrop-blur-md p-6 flex flex-col items-center">
        <UInput
          v-model="search"
          placeholder="Add a video, paste a video link or describe with text"
          class="w-full text-lg"
          icon="i-lucide-search"
          size="lg"
        />
        <div class="flex items-center justify-end w-full mt-2 text-gray-300 text-xs">
          <span class="mr-2">10</span>
          <UIcon name="i-lucide-info" />
        </div>
      </UCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const search = ref('')
</script>

<style scoped>
.flex {
  display: flex;
}
</style> 