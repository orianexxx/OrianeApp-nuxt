<template>
  <div class="absolute inset-0 h-screen w-screen overflow-hidden bg-black">
    <div
      ref="columnsWrapper"
      class="grid h-full w-full overflow-hidden"
      :style="gridWrapperStyles"
    >
      <template
        v-for="(col, colIndex) in numColumns"
        :key="col"
      >
        <div class="video-column relative h-full min-w-0 overflow-hidden">
          <div
            class="scrolling-content flex flex-col"
            :class="colIndex % 2 ? 'animate-scroll-down' : 'animate-scroll-up'"
            :style="getColumnStyle(colIndex)"
          >
            <template
              v-for="item in itemsPerColumn"
              :key="item"
            >
              <div
                class="video-item relative w-full shrink-0 overflow-hidden"
                :style="getVideoWrapperStyle"
              >
                cdiv class="relative h-full w-full"e
                  c!-- Enhanced skeleton with shimmer --e
                  cdiv
                    class="absolute inset-0 bg-neutral-700 dark:bg-neutral-800 overflow-hidden"
                    :style="{ borderRadius: `${borderRadius}px` }"
                  e
                    c!-- Base skeleton layer --e
                    cdiv class="absolute inset-0 bg-gradient-to-br from-neutral-600 to-neutral-700 dark:from-neutral-700 dark:to-neutral-800" /e
                    
                    c!-- Shimmer overlay --e
                    cdiv class="absolute inset-0 shimmer" /e
                    
                    c!-- Play button skeleton --e
                    cdiv class="absolute inset-0 flex items-center justify-center"e
                      cdiv
                        class="w-8 h-8 bg-neutral-500 dark:bg-neutral-600 rounded-full opacity-60 animate-pulse
                        flex items-center justify-center"
                      e
                        cdiv
                          class="w-0 h-0 border-l-[4px] border-l-white/50
                          border-t-[3px] border-t-transparent border-b-[3px] border-b-transparent ml-0.5"
                        /e
                      c/dive
                    c/dive
                    
                    c!-- Bottom info bar skeleton --e
                    cdiv class="absolute bottom-0 left-0 right-0 p-2"e
                      cdiv class="space-y-1"e
                        cdiv class="h-2 bg-neutral-500/50 rounded w-3/4" /e
                        cdiv class="h-1.5 bg-neutral-500/30 rounded w-1/2" /e
                      c/dive
                    c/dive
                  c/dive
                c/dive
              </div>
            </template>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  numColumns: number;
  itemPadding: number;
  borderRadius: number;
  borderWidth: number;
  phoneWidth: number;
  phoneHeight: number;
  opacity: number;
  animate: boolean;
  screensPerColumn: number;
  columnPositions: Record<number, number>;
  columnDurations: Record<number, number>;
}>();

const columnsWrapper = ref<HTMLDivElement | null>(null);
const itemsPerColumn = ref(6);

const phoneVideoItemHeightPx = computed(() => {
  if (!columnsWrapper.value) return 250;
  const { offsetWidth: ww } = columnsWrapper.value;
  const colW = ww / props.numColumns;
  return (colW / props.phoneWidth) * props.phoneHeight;
});

const gridWrapperStyles = computed(() => ({
  opacity: props.opacity,
  gridTemplateColumns: `repeat(${props.numColumns}, minmax(0,1fr))`,
  gap: `${props.itemPadding}px`,
}));

const getColumnStyle = (colIndex: number) => {
  return {
    gap: `${props.itemPadding}px`,
    animationDuration: props.animate ? `${props.columnDurations[colIndex]}s` : '0s',
    transform: `translateY(${props.columnPositions[colIndex] ?? 0}px)`,
  };
};

const getVideoWrapperStyle = computed(() => ({
  height: `${phoneVideoItemHeightPx.value}px`,
  borderRadius: `${props.borderRadius}px`,
}));

onMounted(() => {
  nextTick(() => {
    if (!columnsWrapper.value) return;
    const { offsetHeight: wh } = columnsWrapper.value;
    const perScreen = Math.ceil(wh / phoneVideoItemHeightPx.value);
    itemsPerColumn.value = Math.max(
      2,
      Math.ceil(perScreen * props.screensPerColumn),
    );
  });
});
</script>

<style scoped>
.video-column .scrolling-content {
  will-change: transform;
}

.animate-scroll-up {
  animation: scrollUp linear infinite;
}

.animate-scroll-down {
  animation: scrollDown linear infinite;
}

@keyframes scrollUp {
  from {
    transform: translateY(0%);
  }
  to {
    transform: translateY(-50%);
  }
}

@keyframes scrollDown {
  from {
    transform: translateY(-50%);
  }
  to {
    transform: translateY(0%);
  }
}

/* Shimmer animation for skeleton loading */
.shimmer {
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0) 0%,
    rgba(255, 255, 255, 0.1) 20%,
    rgba(255, 255, 255, 0.2) 50%,
    rgba(255, 255, 255, 0.1) 80%,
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
    rgba(255, 255, 255, 0.05) 20%,
    rgba(255, 255, 255, 0.1) 50%,
    rgba(255, 255, 255, 0.05) 80%,
    rgba(255, 255, 255, 0) 100%
  );
}
</style>
