<template>
  <CommonBtnIcon
    icon="i-heroicons-cloud-arrow-down-16-solid"
    class="!text-white dark:!text-white bg-black/60 hover:!bg-black/70
      w-8 h-8 transition-all duration-300 ease-in-out"
    color="white"
    :loading="loading"
    @click="downloadVideo(videoId)"
  />
</template>

<script setup lang="ts">
defineProps<{
  videoId: string;
}>();

const { auth } = useStore();
const { chat: chatToasts } = useToasts();
const { downloadVideoSuccess, downloadVideoError } = chatToasts;

const loading = ref(false);

const downloadVideo = async (videoId: string) => {
  try {
    loading.value = true;
    // Extract platform and code from video_id (format: "platform/code")
    const [platform, code] = videoId.split('/');

    if (!platform || !code) {
      console.error('Invalid video ID format:', videoId);
      return;
    }

    // Use our server endpoint to download the video
    const downloadUrl = `/api/app/assets/download-video?platform=${
      encodeURIComponent(platform)}&code=${encodeURIComponent(code)}`;

    const accessToken = auth.token.accessToken;

    // Fetch the video with authentication
    const response = await fetch(downloadUrl, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to download video');
    }

    // Create a blob from the response
    const blob = await response.blob();

    // Create a temporary URL for the blob
    const blobUrl = URL.createObjectURL(blob);

    // Create and trigger download
    const a = document.createElement('a');
    a.href = blobUrl;
    const name = `${platform}_${code}.mp4`;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    // Clean up the blob URL
    URL.revokeObjectURL(blobUrl);

    downloadVideoSuccess(name);
  } catch (error) {
    console.error('Error downloading video:', error);
    downloadVideoError(name);
  } finally {
    loading.value = false;
  }
};
</script>
