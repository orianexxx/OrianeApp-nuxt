<template>
  <div class="flex items-center justify-center h-64">
    <p class="text-red-400">
      {{ error }}
    </p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  error: string;
}>();
</script>
