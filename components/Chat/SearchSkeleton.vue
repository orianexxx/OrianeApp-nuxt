<template>
  <div
    class="w-full p-4"
    :style="containerStyles"
  >
    <!-- Skeleton grid -->
    <div
      class="grid gap-4 justify-items-center animate-pulse"
      :style="gridStyles"
    >
      <div
        v-for="i in skeletonCount"
        :key="i"
        class="skeleton-card border border-black10 dark:border-white10 rounded-2xl
          overflow-hidden shadow-lg"
        :style="cardStyles"
      >
        <!-- Video player skeleton -->
        <div
          class="relative bg-black10 dark:bg-white10"
          :style="videoSectionStyles"
        >
          <!-- Play button skeleton -->
          <div class="absolute inset-0 flex items-center justify-center">
            <div
              class="bg-black10 dark:bg-white10 rounded-full opacity-80"
              :style="playButtonStyles"
            />
          </div>

          <!-- Video loading shimmer -->
          <div class="absolute inset-0 shimmer" />
        </div>

        <!-- Frame grid skeleton -->
        <div
          v-if="showFrameGrid"
          class="p-2"
        >
          <div
            class="grid gap-1"
            :style="frameGridStyles"
          >
            <div
              v-for="j in frameCount"
              :key="j"
              class="bg-black10 dark:bg-white10 rounded-lg relative overflow-hidden"
              :style="frameStyles"
            >
              <div class="absolute inset-0 shimmer" />
            </div>
          </div>
        </div>
      </div>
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
  showFrameGrid?: boolean;
  frameGridColumns?: number;
  frameCount?: number;
}>(), {
  phoneWidth: 250,
  phoneHeight: 445,
  numColumns: 3,
  minHeight: 'min-h-screen',
  skeletonRows: 2,
  showFrameGrid: true,
  frameGridColumns: 3,
  frameCount: 9,
});

const containerStyles = computed(() => ({
  minHeight: props.minHeight === 'min-h-screen' ? '100vh' : props.minHeight,
}));

const gridStyles = computed(() => ({
  gridTemplateColumns: `repeat(${props.numColumns}, ${props.phoneWidth}px)`,
  gap: '16px',
}));

const cardStyles = computed(() => ({
  width: `${props.phoneWidth}px`,
  height: `${props.phoneHeight}px`,
}));

const videoSectionStyles = computed(() => ({
  height: '350px', // Video section height
}));

const playButtonStyles = computed(() => ({
  width: '48px',
  height: '48px',
}));

const frameGridStyles = computed(() => ({
  gridTemplateColumns: `repeat(${props.frameGridColumns}, 1fr)`,
}));

const frameStyles = computed(() => ({
  aspectRatio: '16/9',
}));

const skeletonCount = computed(() => {
  return props.numColumns * props.skeletonRows;
});
</script>

<style scoped>
.skeleton-card {
  transition: all 0.3s ease;
}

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
