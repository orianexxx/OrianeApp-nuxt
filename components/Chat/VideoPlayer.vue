<template>
  <div
    class="video-wrapper relative bg-black10 dark:bg-white10"
    @mouseenter="isHovered = true"
    @mouseleave="isHovered = false"
  >
    <NuxtLink
      :to="getUrlFromVideoId(video.video_id) || ''"
      target="_blank"
      rel="noopener noreferrer"
      class="absolute top-2 right-2 z-40 rounded-full"
    >
      <CommonBtnIcon
        class=" !text-white rounded-full px-1.5"
        icon="i-hugeicons-link-square-02"
      />
    </NuxtLink>
    <!-- Loading skeleton for thumbnail -->
    <div
      v-if="thumbnailLoading"
      class="absolute inset-0 bg-black10 dark:bg-white10
        flex items-center justify-center overflow-hidden"
    >
      <!-- Shimmer effect -->
      <div class="absolute inset-0 shimmer" />

      <!-- Play button skeleton -->
      <div
        class="w-16 h-16 bg-black10 dark:bg-white10 rounded-full opacity-60
          animate-pulse flex items-center justify-center"
      >
        <div
          class="w-0 h-0 border-l-[8px] border-l-black10 dark:border-l-white10
          border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent ml-1"
        />
      </div>
    </div>

    <!-- Thumbnail (highest scored frame) -->
    <img
      v-show="!isPlaying && !thumbnailLoading"
      :src="getVideoThumbnail(video)"
      :alt="`${video.video_id} thumbnail`"
      class="absolute inset-0 w-full h-full object-cover cursor-pointer"
      @click="$emit('play')"
      @error="$emit('thumbnailError')"
      @load="$emit('thumbnailLoad')"
    >

    <!-- Play button overlay -->
    <ChatPlayButton
      v-if="!isPlaying && !thumbnailLoading"
      @click="$emit('play')"
    />

    <video
      v-show="isPlaying"
      :key="video.video_id"
      :src="video.video_path"
      :poster="getVideoThumbnail(video)"
      controls
      preload="metadata"
      muted
      playsinline
      class="w-full h-full object-cover"
      @loadstart="$emit('videoLoadStart')"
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

defineProps<{
  video: VideoResult;
  isPlaying: boolean;
  thumbnailLoading: boolean;
}>();

defineEmits([
  'play',
  'videoLoadStart',
  'videoError',
  'videoPlay',
  'videoPause',
  'thumbnailError',
  'thumbnailLoad',
]);

const isHovered = ref(false);

const getVideoThumbnail = (video: VideoResult): string => {
  // Use the highest scored frame (first frame since they're sorted by score)
  return video.frames[0]?.frame_path || '';
};
</script>

<style scoped>
.video-wrapper {
  height: 350px; /* Most of the phone height for video */
  position: relative;
  overflow: hidden;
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
</style>
