<template>
  <div
    class="phone-container border border-black10 dark:border-white10 rounded-2xl
      overflow-hidden shadow-lg shadow-black10 dark:shadow-white10/50"
    :style="phoneStyles"
  >
    <ChatVideoPlayer
      :video="video"
      :is-playing="videoPlaying"
      :thumbnail-loading="thumbnailLoading"
      @play="$emit('play', video)"
      @video-load-start="$emit('videoLoadStart')"
      @video-error="$emit('videoError', $event)"
      @video-play="$emit('videoPlay', video)"
      @video-pause="$emit('videoPause', video)"
      @thumbnail-error="$emit('thumbnailError', video)"
      @thumbnail-load="$emit('thumbnailLoad', video)"
    />
    <ChatFrameGrid
      :video="video"
      :frame-loading="frameLoading"
      @seek-to-frame="$emit('seekToFrame', video, $event)"
      @frame-error="$emit('frameError', $event.frame, $event.event)"
      @frame-load="$emit('frameLoad', $event)"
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
  videoPlaying: boolean;
  thumbnailLoading: boolean;
  frameLoading: Record<string, boolean>;
  phoneWidth: number;
  phoneHeight: number;
}>();

defineEmits([
  'play',
  'videoLoadStart',
  'videoError',
  'videoPlay',
  'videoPause',
  'thumbnailError',
  'thumbnailLoad',
  'seekToFrame',
  'frameError',
  'frameLoad',
]);

const phoneStyles = computed(() => ({
  width: `${props.phoneWidth}px`,
  height: `${props.phoneHeight}px`,
}));
</script>

<style scoped>
.phone-container {
  transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.3s ease;
}

.phone-container:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px;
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
