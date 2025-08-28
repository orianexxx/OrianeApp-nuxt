<template>
  <div
    class="phone-container overflow-hidden rounded-2xl relative"
    :style="phoneStyles"
    @mouseenter="onMouseEnter"
    @mouseleave="onMouseLeave"
  >
    <ChatBtnPlatform
      v-if="isHovered"
      :video-id="video.video_id"
      class="absolute top-2 left-2 z-40"
    />
    <ChatBtnDownloadVideo
      v-if="isHovered"
      :video-id="video.video_id"
      class="absolute top-2 right-2 z-40"
    />
    <div class="absolute bottom-2 left-2 z-40">
      <UIcon
        name="i-hugeicons-play"
        class="h-6 w-6 -mb-1.5 mr-1"
      />
      <span class="text-white">{{ views }}</span>
    </div>

    <ChatVideoPlayer
      ref="videoPlayerRef"
      :video="video"
      :is-playing="videoPlaying"
      :thumbnail-loading="thumbnailLoading"
      :video-loading="videoLoading"
      :should-load-video="shouldLoadVideo"
      @video-load-start="$emit('videoLoadStart', video)"
      @video-loaded="$emit('videoLoaded', video)"
      @video-error="$emit('videoError', $event)"
      @video-play="$emit('videoPlay', video)"
      @video-pause="$emit('videoPause', video)"
      @thumbnail-error="$emit('thumbnailError', video)"
      @thumbnail-load="$emit('thumbnailLoad', video)"
    />
    <ChatFramesPopover
      :is-open="isHovered"
      :frames="video.frames"
      :select-frame="selectFrame"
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
  thumbnailLoading: boolean;
  videoLoading: boolean;
  shouldLoadVideo: boolean;
  phoneWidth: number;
  phoneHeight: number;
}>();

const emit = defineEmits([
  'videoLoadStart',
  'videoLoaded',
  'videoError',
  'videoPlay',
  'videoPause',
  'thumbnailError',
  'thumbnailLoad',
  'videoHover',
  'videoUnhover',
]);

const isHovered = ref(false);
const videoPlaying = ref(false);
const videoPlayerRef = ref();

const onMouseEnter = () => {
  videoPlaying.value = true;
  isHovered.value = true;
  emit('videoHover', props.video);
};

const onMouseLeave = () => {
  videoPlaying.value = false;
  isHovered.value = false;
  emit('videoUnhover', props.video);
};

const phoneStyles = computed(() => ({
  width: `${props.phoneWidth}px`,
  height: `${props.phoneHeight}px`,
}));

const getRandomViews = () => {
  const min = 8_000;
  const max = 1_350_550;
  const views = Math.floor(Math.random() * (max - min + 1)) + min;
  if (views < 1000) {
    return `${views}K`;
  } else if (views < 1_000_000) {
    return `${(views / 1000).toFixed(0)}K`;
  } else {
    return `${(views / 1_000_000).toFixed(1)}M`;
  }
};

const views = getRandomViews();

const selectFrame = (frame: Frame) => {
  const targetTime = Math.max(0, frame.payload.frame_second - 1);

  // Seek to the frame timestamp minus 1 second
  if (videoPlayerRef.value) {
    videoPlayerRef.value.seekToTime(targetTime);

    // Ensure the video continues playing after seeking
    if (!videoPlaying.value) {
      videoPlaying.value = true;
    }
  }
};
</script>

<style scoped>
.phone-container {
  transition: transform 0.2s ease, box-shadow 0.05s ease, opacity 0.3s ease;
}

.phone-container:hover {
  transform: translateY(-4px) scale(1.02);
  /* box-shadow: 0 4px 22px rgba(0,0,0,0.4); */
}
/* .dark .phone-container:hover {
  box-shadow: 0px 4px 22px rgba(255,255,255,0.3);
} */

/* Ensure images fade in smoothly */
.phone-container img {
  transition: opacity 0.3s ease;
}

.phone-container img[src=""],
.phone-container img:not([src]) {
  opacity: 0;
}
</style>
