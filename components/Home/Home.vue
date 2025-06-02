<template>
  <div class="flex flex-col items-center justify-center min-h-screen p-4">
    <UInput
      v-model="searchQuery"
      placeholder="Search..."
      class="w-full max-w-md"
      icon="i-heroicons-magnifying-glass"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const searchQuery = ref('')
</script> 