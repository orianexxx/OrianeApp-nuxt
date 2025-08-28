<template>
  <UPopover
    :open="open"
    :ui="{
      content: 'bg-white dark:bg-black rounded-lg',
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
        class="flex justify-start gap-1.5 p-1.5 px-2 not-first:rounded-lg w-38 h-[40px]
          bg-black20 dark:bg-white20 overflow-x-scroll"
        @mouseenter="isHovered = true"
        @mouseleave="isHovered = false"
      >
        <NuxtImg
          v-for="frame in framesToShow"
          :key="frame.id"
          :src="frame.frame_path"
          class="h-[66px] w-[37px] object-cover rounded-md cursor-pointer"
          @click="selectFrame(frame)"
        />
        <div
          v-if="showLoadMore"
          class="text-xs w-full text-start cursor-pointer"
          @click="loadMoreFrames"
        >
          {{ $t('chat.loadMoreFrames') }}
        </div>
      </div>
    </template>
  </UPopover>
</template>

<script setup lang="ts">
const props = defineProps<{
  isOpen: boolean;
  frames: Frame[];
  selectFrame: (frame: Frame) => void;
}>();

const isHovered = ref(false);
const open = ref(props.isOpen);

watch(() => props.isOpen, (v) => {
  if (!v) {
    setTimeout(() => {
      open.value = isHovered.value;
    }, 300);
  } else {
    open.value = true;
  }
});
const nFramesToShow = 12;
const framesToShow = ref(props.frames?.length > nFramesToShow
  ? props.frames.slice(0, nFramesToShow)
  : props.frames ?? []);

const nHiddenFrames = computed(() => props.frames?.length - framesToShow.value?.length);
const showLoadMore = computed(() => nHiddenFrames.value > 0);

const loadMoreFrames = () => {
  framesToShow.value = props.frames?.slice(0,
    framesToShow.value?.length + nFramesToShow) ?? [];
};
</script>
