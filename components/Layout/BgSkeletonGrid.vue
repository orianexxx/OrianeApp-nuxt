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
                <div class="relative h-full w-full">
                  <USkeleton
                    class="absolute inset-0"
                    :style="{ borderRadius: `${borderRadius}px` }"
                  />
                </div>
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
</style>
