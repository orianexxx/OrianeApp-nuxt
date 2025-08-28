<template>
  <UPopover
    :open="open"
    :ui="{
      content: 'bg-transparent dark:bg-transparent rounded-lg',
    }"
    :content="{
      align: 'center',
      side: 'bottom',
      sideOffset: 2,
    }"
    arrow
  >
    <div />
    <template #content>
      <div
        ref="scrollContainer"
        class="flex justify-start items-center gap-1.5 p-2 rounded-lg w-40 h-full
          overflow-x-auto overflow-y-hidden custom-scrollbar
          !bg-white/60 dark:!bg-black/60 backdrop-blur-sm
          hover:bg-white/50 dark:hover:!bg-black/50"
        :class="{ '!pb-0.5': hasHorizontalScrollbar }"
        @mouseenter="handleMouseEnter"
        @mouseleave="handleMouseLeave"
      >
        <div
          v-for="frame in framesToShow"
          :key="frame.id"
          class="relative h-[66px] w-[37px] flex-shrink-0 cursor-pointer hover:scale-105
            transition-transform duration-200"
          @click="selectFrame(frame)"
        >
          <!-- Skeleton loader -->
          <div
            v-if="loadingStates[frame.id]"
            class="absolute inset-0 bg-black10 dark:bg-white10 rounded-md
              animate-pulse"
          />
          <!-- Actual image -->
          <NuxtImg
            :src="frame.frame_path"
            class="h-full w-full object-cover rounded-md"
            :class="{ 'opacity-0': loadingStates[frame.id] }"
            @load="handleImageLoad(frame.id)"
            @error="handleImageError(frame.id)"
          />
        </div>
        <UTooltip
          v-if="showLoadMore"
          :text="$t('chat.loadMoreFrames')"
          :delay-duration="0"
          class="flex-shrink-0"
        >
          <CommonBtnGlass
            icon="i-hugeicons-plus-sign"
            class="bg-white/30 dark:bg-black/30 hover:bg-white/40
              dark:hover:bg-black/40"
            @click="loadMoreFrames"
          />
        </UTooltip>
      </div>
    </template>
  </UPopover>
</template>

<script setup lang="ts">
const props = defineProps<{
  id: string;
  isOpen: boolean;
  frames: Frame[];
  selectFrame: (frame: Frame) => void;
}>();

const open = ref(false);
const isHovered = ref(false);
const scrollContainer = ref<HTMLElement>();
const deactivateTimeout: NodeJS.Timeout | null = null;

watch(() => props.isOpen, (v) => {
  if (!v) {
    setTimeout(() => {
      open.value = isHovered.value;
    }, 500);
  } else {
    nextTick(() => {
      setTimeout(() => {
        checkScrollbar();
      }, 50); // Small delay to ensure content is fully rendered
    });
    setTimeout(() => {
      open.value = true;
      // Check scrollbar after opening and DOM updates
    }, 200);
  }
});

// Frames data
const nFramesToShow = 12;
const framesToShow = ref(props.frames?.length > nFramesToShow
  ? props.frames.slice(0, nFramesToShow)
  : props.frames ?? []);

const nHiddenFrames = computed(() => props.frames?.length - framesToShow.value?.length);
const showLoadMore = computed(() => nHiddenFrames.value > 0);

// Detect if horizontal scrollbar is present
const hasHorizontalScrollbar = ref(false);

const checkScrollbar = () => {
  if (scrollContainer.value) {
    const scrollWidth = scrollContainer.value.scrollWidth;
    const clientWidth = scrollContainer.value.clientWidth;
    const hasScroll = scrollWidth > clientWidth;
    hasHorizontalScrollbar.value = hasScroll;
  }
};

// Watch framesToShow to recheck scrollbar
watch(framesToShow, () => {
  nextTick(() => {
    checkScrollbar();
  });
});

const handleMouseEnter = () => {
  isHovered.value = true;
};

const handleMouseLeave = () => {
  isHovered.value = false;
  open.value = false;
};
// Image loading states
const loadingStates = ref<Record<string, boolean>>({});

const loadMoreFrames = () => {
  framesToShow.value = props.frames?.slice(0,
    framesToShow.value?.length + nFramesToShow) ?? [];
  // Recheck scrollbar after loading more frames
  nextTick(() => {
    checkScrollbar();
  });
};

const handleImageLoad = (frameId: string) => {
  loadingStates.value[frameId] = false;
  // Recheck scrollbar after image loads
  nextTick(() => {
    checkScrollbar();
  });
};

const handleImageError = (frameId: string) => {
  loadingStates.value[frameId] = false;
  // Recheck scrollbar after image error
  nextTick(() => {
    checkScrollbar();
  });
};

// Initialize loading states when frames change
watch(() => props.frames, (newFrames) => {
  if (newFrames) {
    const newLoadingStates: Record<string, boolean> = {};
    newFrames.forEach((frame) => {
      newLoadingStates[frame.id] = true;
    });
    loadingStates.value = newLoadingStates;
  }
}, { immediate: true });

// Check scrollbar on mount and when frames change
onMounted(() => {
  checkScrollbar();
});

// Cleanup timeout on unmount
onUnmounted(() => {
  if (deactivateTimeout) {
    clearTimeout(deactivateTimeout);
  }
});
</script>

<style scoped>
/* Custom scrollbar styles */
.custom-scrollbar {
  /* Hide vertical scrollbar for Webkit browsers */
  scrollbar-width: thin; /* Firefox */
  scrollbar-color: #000000 transparent; /* Firefox: thumb and track colors */
}

/* Webkit browsers (Chrome, Safari, Edge) */
.custom-scrollbar::-webkit-scrollbar {
  height: 4px; /* Horizontal scrollbar height */
  width: 0px; /* Hide vertical scrollbar completely */
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
  border-radius: 0;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #000000;
  border-radius: 2px;
  transition: background-color 0.2s ease;
}

.dark .custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #ffffff;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background-color: #333333;
}

/* Hide vertical scrollbar completely */
.custom-scrollbar::-webkit-scrollbar-corner {
  background: transparent;
}
</style>
