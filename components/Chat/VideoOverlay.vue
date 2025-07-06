<template>
  <div
    class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black20
      dark:from-white20 to-transparent p-3"
  >
    <div class="text-white text-xs space-y-1 font-medium">
      <div class="flex justify-between">
        <span>
          {{ firstLetterToUpperCase(video.video_id.split('/')[0]) }}:
          <span class="text-[11px] opacity-90">
            {{ video.video_id.split('/')[1] }}
          </span>
        </span>
        <span>
          {{ Number(video.max_score * 100).toFixed(2) }}%
        </span>
      </div>
      <div class="opacity-70">
        {{ video.frames.length }} frame{{ video.frames.length !== 1 ? 's' : '' }}
      </div>
    </div>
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
}>();
</script>
