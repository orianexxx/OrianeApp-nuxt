<template>
  <NuxtLink
    :to="url"
    target="_blank"
    rel="noopener noreferrer"
  >
    <CommonBtnIcon
      :icon="hover ? 'i-hugeicons-link-square-02' : icon"
      class="!text-white dark:!text-white bg-black/60 hover:!bg-black/70
        w-8 h-8 transition-all duration-300 ease-in-out"
      color="white"
      size="sm"
      @mouseenter="hover = true"
      @mouseleave="hover = false"
    />
  </NuxtLink>
</template>

<script setup lang="ts">
const props = defineProps<{
  videoId: string;
}>();

const url = getUrlFromVideoId(props.videoId);
const platform = getPlatformFromVideoId(props.videoId);

const { ui } = useStore();

const hover = ref(false);

const icon = computed(() => {
  switch (platform) {
    case 'instagram':
      return 'i-line-md-instagram';
    case 'tiktok':
      return 'i-line-md-tiktok';
    case 'youtube':
      return 'i-line-md-youtube';
    case 'linkedin':
      return 'i-line-md-linkedin';
    default:
      return 'i-heroicons-globe-alt';
  }
});
</script>
