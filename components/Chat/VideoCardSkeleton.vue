<template>
  <div
    class="skeleton-card rounded-2xl overflow-hidden shadow-lg"
    :style="cardStyles"
  >
    <!-- Video player skeleton -->
    <div
      class="relative bg-black10 dark:bg-white10"
      :style="videoSectionStyles"
    >
      <!-- Video loading shimmer -->
      <div
        v-if="animate"
        class="absolute inset-0 shimmer"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  phoneWidth?: number;
  phoneHeight?: number;
  animate?: boolean;
}>(), {
  phoneWidth: 250,
  phoneHeight: 445,
  animate: true,
});

const cardStyles = computed(() => ({
  width: `${props.phoneWidth}px`,
  height: `${props.phoneHeight}px`,
}));

const videoSectionStyles = computed(() => ({
  height: '100%', // Fill entire card height
}));
</script>

<style scoped>
.skeleton-card {
  transition: all 0.3s ease;
}

/* Shimmer effect for video loading */
.shimmer {
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0) 0%,
    rgba(255, 255, 255, 0.2) 20%,
    rgba(255, 255, 255, 0.5) 50%,
    rgba(255, 255, 255, 0.2) 80%,
    rgba(255, 255, 255, 0) 100%
  );
  animation: shimmer 2s infinite;
}

@keyframes shimmer {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}

/* Dark mode shimmer */
.dark .shimmer {
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0) 0%,
    rgba(255, 255, 255, 0.1) 20%,
    rgba(255, 255, 255, 0.2) 50%,
    rgba(255, 255, 255, 0.1) 80%,
    rgba(255, 255, 255, 0) 100%
  );
}
</style>
