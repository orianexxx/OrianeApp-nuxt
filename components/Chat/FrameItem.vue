<template>
  <div
    class="relative group cursor-pointer h-12 rounded overflow-hidden bg-black10
      dark:bg-white10"
    @click="$emit('click')"
  >
    <!-- Frame loading skeleton -->
    <div
      v-if="isLoading"
      class="absolute inset-0 bg-black10 dark:bg-white10 flex items-center
        justify-center overflow-hidden"
    >
      <!-- Shimmer effect -->
      <div class="absolute inset-0 shimmer-frame" />

      <!-- Play indicator skeleton -->
      <div
        class="w-3 h-3 bg-black10 dark:bg-white10 rounded-full opacity-60 animate-pulse"
      />
    </div>

    <img
      v-show="!isLoading"
      :src="frame.frame_path"
      :alt="`Frame ${index + 1}`"
      class="w-full h-full object-cover group-hover:opacity-80 transition-opacity"
      @error="$emit('error', $event)"
      @load="$emit('load')"
    >

    <!-- Hover overlay -->
    <div
      class="absolute inset-0 bg-blue-500/20 opacity-0 group-hover:opacity-100
        transition-opacity"
    />

    <!-- Score overlay on hover show the score instead of the frame seconds -->
    <div
      class="absolute top-1 right-1 bg-black/80 text-white text-xs px-1 py-0.5
        rounded text-[10px] transition-all duration-200"
    >
      <span class="group-hover:hidden">
        {{ frame.payload.frame_second.toFixed(2) }}s
      </span>
      <span class="hidden group-hover:inline">
        {{ Number(frame.score * 100).toFixed(2) }}%
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Frame {
  id: string;
  score: number;
  frame_path: string;
  payload: {
    frame_second: number;
    [key: string]: unknown;
  };
}

defineProps<{
  frame: Frame;
  index: number;
  isLoading: boolean;
}>();

defineEmits(['click', 'error', 'load']);
</script>

<style scoped>
/* Shimmer effect for frame loading */
.shimmer-frame {
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0) 0%,
    rgba(255, 255, 255, 0.1) 20%,
    rgba(255, 255, 255, 0.2) 50%,
    rgba(255, 255, 255, 0.1) 80%,
    rgba(255, 255, 255, 0) 100%
  );
  animation: shimmerFrame 1.5s infinite;
}

@keyframes shimmerFrame {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}
</style>
