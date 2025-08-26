<template>
  <div
    class="relative w-full h-full overflow-hidden bg-black10 dark:bg-white10"
    @mouseenter="isHovered = true"
    @mouseleave="isHovered = false"
  >
    <!-- Loading skeleton for thumbnail -->
    <div
      v-if="thumbnailLoading"
      class="absolute inset-0"
    >
      <ChatVideoCardSkeleton
        :animate="false"
      />
    </div>

    <!-- Thumbnail (highest scored frame) -->
    <img
      v-show="!thumbnailLoading"
      :src="getVideoThumbnail(video)"
      :alt="`${video.video_id} thumbnail`"
      class="absolute inset-0 w-full h-full object-cover cursor-pointer
             transition-opacity duration-500"
      :style="{ opacity: (isPlaying && videoLoaded) ? 0 : 1 }"
      @error="$emit('thumbnailError')"
      @load="$emit('thumbnailLoad')"
    >

    <!-- Loading spinner when hovering but video not ready -->
    <div
      v-if="isHovered && !videoLoaded"
      class="absolute inset-0 flex items-center justify-center
      bg-black10 dark:bg-white10 backdrop-blur-sm z-10"
    >
      <CommonSpinner class="w-12 h-12 text-white" />
    </div>

    <video
      v-show="isPlaying"
      ref="videoRef"
      :key="video.video_id"
      :data-src="video.video_path"
      :poster="getVideoThumbnail(video)"
      :controls="false"
      preload="none"
      muted
      loop
      playsinline
      class="w-full h-full object-cover transition-opacity duration-500"
      :style="{ opacity: videoLoaded ? 1 : 0 }"
      @loadeddata="handleVideoLoaded"
      @loadedmetadata="handleVideoLoadedMetadata"
      @error="$emit('videoError')"
      @play="$emit('videoPlay')"
      @pause="$emit('videoPause')"
    />

    <!-- Video overlay info - shows when not hovered -->
    <!-- Always render overlay with opacity transition to prevent hover conflicts -->
    <ChatVideoOverlay
      :video="video"
      :class="{
        'opacity-0 pointer-events-none': isHovered && isPlaying,
        'opacity-100': !isHovered || !isPlaying,
      }"
      class="transition-opacity duration-300 ease-in-out"
    />
  </div>
</template>

<script setup lang="ts">
interface VideoResult {
  video_id: string;
  avg_score: number;
  max_score: number;
  video_path: string;
  frames: Frame[];
  responsed_in: number;
}

interface Frame {
  id: string;
  score: number;
  frame_path: string;
  payload: {
    frame_second: number;
    [key: string]: unknown;
  };
}

const props = defineProps<{
  video: VideoResult;
  isPlaying: boolean;
  thumbnailLoading: boolean;
}>();

defineEmits([
  'videoLoadStart',
  'videoError',
  'videoPlay',
  'videoPause',
  'thumbnailError',
  'thumbnailLoad',
]);

const isHovered = ref(false);
const videoRef = ref<HTMLVideoElement>();
const videoLoaded = ref(false);

// Load video immediately on mount (like BgVideoGrid)
onMounted(() => {
  nextTick(() => {
    if (videoRef.value && videoRef.value.dataset.src) {
      videoRef.value.src = videoRef.value.dataset.src;
      videoRef.value.load();
    }
  });
});

const handleVideoLoaded = () => {
  videoLoaded.value = true;

  // If video should be playing and we just loaded, start playing
  if (props.isPlaying && videoRef.value) {
    videoRef.value.play().catch((err) => {
      console.error('Error playing video after loading:', err);
    });
  }
};

const handleVideoLoadedMetadata = () => {
  console.log('📊 Video metadata loaded!');
  // Seek to the most scored frame when video metadata is loaded
  if (videoRef.value && props.video.frames.length > 0) {
    const bestFrame = props.video.frames[0]; // First frame has highest score
    const frameSecond = bestFrame.payload.frame_second;
    if (frameSecond !== undefined && frameSecond >= 0) {
      videoRef.value.currentTime = frameSecond;
    }
  }

  // If video should be playing, start it now that metadata is loaded
  if (props.isPlaying && videoRef.value) {
    videoRef.value.play().catch((err) => {
      console.error('Error playing video after metadata loaded:', err);
    });
  }
};

// Watch for play state changes
watch(() => props.isPlaying, (newIsPlaying) => {
  if (videoRef.value) {
    if (newIsPlaying) {
      console.log('🎯 Starting video playback...');

      // Try to play (video should already be loaded from onMounted)
      videoRef.value.play().catch((err) => {
        console.error('Error playing video:', err);
      });
    } else {
      console.log('⏸️ Pausing video...');
      videoRef.value.pause();
    }
  }
});

const getVideoThumbnail = (video: VideoResult): string => {
  // Use the highest scored frame (first frame since they're sorted by score)
  return video.frames[0]?.frame_path || '';
};
</script>
