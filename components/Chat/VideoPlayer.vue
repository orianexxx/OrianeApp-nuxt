<template>
  <div
    class="relative w-full h-full overflow-hidden bg-black10 dark:bg-white10"
    @mouseenter="isHovered = true"
    @mouseleave="isHovered = false"
    @click="toggleMute"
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

    <!-- Loading spinner when hovering and video not loaded yet -->
    <div
      v-if="isHovered && (!videoLoaded || props.videoLoading)"
      class="absolute inset-0 flex items-center justify-center
      bg-black10 dark:bg-white10 backdrop-blur-sm z-10"
    >
      <CommonSpinner class="w-12 h-12 text-white" />
    </div>

    <!-- Mute/Unmute indicator -->
    <div
      v-if="isPlaying && isHovered"
      class="absolute top-2 right-2 z-20 bg-black/50 rounded-full p-1.5
        backdrop-blur-sm transition-opacity duration-200"
    >
      <UIcon
        :name="isMuted ? 'i-heroicons-speaker-x-mark' : 'i-heroicons-speaker-wave'"
        class="w-4 h-4 text-white"
      />
    </div>

    <video
      v-show="isPlaying"
      ref="videoRef"
      :key="video.video_id"
      :data-src="video.video_path"
      :poster="getVideoThumbnail(video)"
      :controls="false"
      preload="none"
      :muted="isMuted"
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
  videoLoading: boolean;
  shouldLoadVideo: boolean;
}>();

const emit = defineEmits([
  'videoLoadStart',
  'videoLoaded',
  'videoError',
  'videoPlay',
  'videoPause',
  'thumbnailError',
  'thumbnailLoad',
]);

const isHovered = ref(false);
const videoRef = ref<HTMLVideoElement>();
const videoLoaded = ref(false);
const videoLoadingState = ref(false);
const isMuted = ref(true); // Videos start muted by default

// Watch for when video should start loading
watch(() => props.shouldLoadVideo, (shouldLoad) => {
  if (shouldLoad && !videoLoaded.value && !videoLoadingState.value && videoRef.value) {
    startVideoLoading();
  }
});

const startVideoLoading = () => {
  if (!videoRef.value || videoLoadingState.value || videoLoaded.value) return;

  videoLoadingState.value = true;
  emit('videoLoadStart');

  if (videoRef.value.dataset.src) {
    videoRef.value.src = videoRef.value.dataset.src;
    videoRef.value.load();
  }
};

const handleVideoLoaded = () => {
  videoLoaded.value = true;
  videoLoadingState.value = false;
  emit('videoLoaded');

  // Ensure video starts muted when loaded
  if (videoRef.value) {
    isMuted.value = true;
    videoRef.value.muted = true;
  }

  // If video should be playing and we just loaded, start playing
  if (props.isPlaying && videoRef.value) {
    videoRef.value.play().catch((err) => {
      console.error('Error playing video after loading:', err);
    });
  }
};

const handleVideoLoadedMetadata = () => {
  // Ensure video is muted when metadata loads
  if (videoRef.value) {
    isMuted.value = true;
    videoRef.value.muted = true;
  }

  // Seek to the most scored frame minus 1 second when video metadata is loaded
  if (videoRef.value && props.video.frames.length > 0) {
    const bestFrame = props.video.frames[0]; // First frame has highest score
    const frameSecond = bestFrame.payload.frame_second;
    if (frameSecond !== undefined && frameSecond >= 0) {
      // Start from 1 second before the most scored frame, just like selectFrame
      videoRef.value.currentTime = Math.max(0, frameSecond - 1);
    }
  }

  // If video should be playing, start it now that metadata is loaded
  if (props.isPlaying && videoRef.value) {
    videoRef.value.play().catch((err) => {
      console.error('Error playing video after metadata loaded:', err);
    });
  }
};

onMounted(() => {
  // Check if video should start loading immediately
  if (props.shouldLoadVideo) {
    nextTick(() => startVideoLoading());
  }
});

// Watch for play state changes
watch(() => props.isPlaying, (newIsPlaying) => {
  if (videoRef.value) {
    if (newIsPlaying) {
      // Reset to muted when starting to play (ensures new hovers start muted)
      isMuted.value = true;
      videoRef.value.muted = true;

      // If video isn't loaded yet, start loading it
      if (!videoLoaded.value && props.shouldLoadVideo) {
        startVideoLoading();
      }

      // Try to play video if it's already loaded
      if (videoLoaded.value) {
        videoRef.value.play().catch((err) => {
          console.error('Error playing video:', err);
        });
      }
    } else {
      videoRef.value.pause();
      // Reset to muted when stopping (ensures clean state for next play)
      isMuted.value = true;
      videoRef.value.muted = true;
    }
  }
});

const getVideoThumbnail = (video: VideoResult): string => {
  // Use the highest scored frame (first frame since they're sorted by score)
  return video.frames[0]?.frame_path || '';
};

const seekToTime = (timeInSeconds: number) => {
  if (videoRef.value && videoLoaded.value) {
    // Ensure the time is within valid range
    const seekTime = Math.max(0, Math.min(timeInSeconds, videoRef.value.duration || 0));
    videoRef.value.currentTime = seekTime;
  }
};

const toggleMute = () => {
  isMuted.value = !isMuted.value;
  if (videoRef.value) {
    videoRef.value.muted = isMuted.value;
  }
};

// Expose the seek method to parent components
defineExpose({
  seekToTime,
});
</script>
