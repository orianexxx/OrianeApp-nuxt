<template>
  <div class="w-full min-h-screen p-4 flex flex-col justify-center items-center">
    <!-- Searching text with shimmer effect -->
    <div
      class="grid gap-4 justify-items-center animate-pulse"
      :style="gridStyles"
    >
      <Transition
        v-for="i in props.skeletonCount"
        :key="i"
        name="skeleton-enter"
        appear
        :style="{ transitionDelay: `${(i - 1) * 100}ms` }"
      >
        <ChatVideoCardSkeleton />
      </Transition>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  phoneWidth?: number;
  phoneHeight?: number;
  numColumns?: number;
  minHeight?: string;
  skeletonRows?: number;
  skeletonCount?: number;
  showFrameGrid?: boolean;
  frameGridColumns?: number;
  frameCount?: number;
}>(), {
  phoneWidth: 250,
  phoneHeight: 445,
  numColumns: 3,
  minHeight: 'min-h-screen',
  skeletonRows: 2,
  skeletonCount: 6,
  showFrameGrid: true,
  frameGridColumns: 3,
  frameCount: 9,
});

const gridStyles = computed(() => ({
  gridTemplateColumns: `repeat(${props.numColumns}, ${props.phoneWidth}px)`,
  gap: '16px',
}));
</script>

<style scoped>
/* Skeleton entrance animations */
.skeleton-enter-enter-active {
  transition: all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.skeleton-enter-enter-from {
  opacity: 0;
  transform: translateY(20px) scale(0.95);
}

.skeleton-enter-enter-to {
  opacity: 1;
  transform: translateY(0) scale(1);
}
</style>
