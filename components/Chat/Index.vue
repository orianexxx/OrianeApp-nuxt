<template>
  <div>
    <NuxtLayout name="header">
      Chat Header
    </NuxtLayout>
    <div class="flex flex-col items-center justify-center h-screen">
      Chat id: <span class="text-red-500">{{ chatId }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  chatId: string;
}>();
</script>
