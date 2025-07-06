<template>
  <div
    class="frames-grid p-2 h-24 overflow-y-auto scrollbar-thin
      scrollbar-track-white10 scrollbar-thumb-white30
      scrollbar-thumb-rounded hover:scrollbar-thumb-white50
    "
  >
    <div class="grid grid-cols-3 gap-1">
      <ChatFrameItem
        v-for="(frame, index) in video.frames.slice(0, 6)"
        :key="frame.id"
        :frame="frame"
        :index="index"
        :is-loading="frameLoading[frame.id]"
        @click="$emit('seekToFrame', frame)"
        @error="$emit('frameError', { frame, event: $event })"
        @load="$emit('frameLoad', frame)"
      />
    </div>
    <div
      v-if="video.frames.length > 6"
      class="text-center mt-1"
    >
      <span class="text-white/50 text-xs">
        +{{ video.frames.length - 6 }} more frames
      </span>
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
  frameLoading: Record<string, boolean>;
}>();

defineEmits(['seekToFrame', 'frameError', 'frameLoad']);
</script>
