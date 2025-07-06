<template>
  <div
    class="absolute inset-0 flex items-center justify-center cursor-pointer z-10"
    @click="$emit('click')"
  >
    <div class="bg-black/50 rounded-full p-4 hover:bg-black/70 transition-colors">
      <svg
        class="w-8 h-8 text-white"
        fill="currentColor"
        viewBox="0 0 24 24"
      >
        <path d="M8 5v14l11-7z" />
      </svg>
    </div>
  </div>
</template>

<script setup lang="ts">
defineEmits(['click']);
</script>
