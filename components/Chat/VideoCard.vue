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
    <ChatVideoPlayer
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
    <!-- <ChatFrameGrid
      :video="video"
      :frame-loading="frameLoading"
      @seek-to-frame="$emit('seekToFrame', video, $event)"
      @frame-error="$emit('frameError', $event.frame, $event.event)"
      @frame-load="$emit('frameLoad', $event)"
    /> -->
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
</script>

<style scoped>
.phone-container {
  transition: transform 0.2s ease, box-shadow 0.05s ease, opacity 0.3s ease;
}

.phone-container:hover {
  transform: translateY(-4px) scale(1.02);
  box-shadow: 0 4px 22px rgba(0,0,0,0.4);
}
.dark .phone-container:hover {
  box-shadow: 0px 4px 22px rgba(255,255,255,0.3);
}

/* Ensure images fade in smoothly */
.phone-container img {
  transition: opacity 0.3s ease;
}

.phone-container img[src=""],
.phone-container img:not([src]) {
  opacity: 0;
}
</style>
