<template>
  <CommonBtnGlass
    :icon="showPlatform ? hover ? linkIcon : icon : linkIcon"
    size="sm"
    :to="url"
    target="_blank"
    rel="noopener noreferrer"
    @mouseenter="hover = true"
    @mouseleave="hover = false"
  />
</template>

<script setup lang="ts">
const props = defineProps<{
  videoId: string;
  showPlatform?: boolean;
}>();

const url = getUrlFromVideoId(props.videoId) || '';
const platform = getPlatformFromVideoId(props.videoId);

const hover = ref(false);

const linkIcon = 'i-hugeicons-link-square-01';

const icon = computed(() => {
  if (props.showPlatform) {
    switch (platform) {
      case 'instagram':
        return 'i-line-md-instagram';
      case 'tiktok':
        return 'i-line-md-tiktok';
      case 'youtube':
        return 'i-line-md-youtube';
      case 'linkedin':
        return 'i-line-md-linkedin';
    }
  }
  return linkIcon;
});
</script>
