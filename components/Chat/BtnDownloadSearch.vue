<template>
  <div
      @mouseenter="isHovering = true"
  >
    <UDropdownMenu
        v-model:open="isHovering"
        :items="items"
        :content="{
        align: 'center',
        side: 'bottom',
        sideOffset: 8,
      }"
        arrow
    >
      <CommonBtnIcon
          icon="i-hugeicons-download-01"
          class="bg-black10 hover:!bg-black20 dark:bg-white10 dark:hover:!bg-white20
        w-9 h-9 transition-all duration-300 ease-in-out"
      />
    </UDropdownMenu>
  </div>
</template>

<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui';

const props = defineProps<{
  searchType?: SearchType;
  searchQuery?: string;
  videoResults?: SearchResults;
}>();

const { t } = useI18n();

const { chat: chatToasts } = useToasts();
const { downloadSearchSuccess, downloadSearchError } = chatToasts;

const isHovering = ref(false);

const items = computed<DropdownMenuItem[]>(() => {
  const hasResults = props.videoResults?.videos
      && props.videoResults.videos.length > 0;

  return [
    {
      label: t('chat.btnDownloadSearch.downloadCsv'),
      icon: 'i-hugeicons-csv-01',
      onClick: downloadCsv,
      disabled: !hasResults,
    },
    {
      label: t('chat.btnDownloadSearch.downloadJson'),
      icon: 'i-hugeicons-code',
      onClick: downloadJson,
      disabled: !hasResults,
    },
  ];
});

const downloadCsv = () => {
  try {
    // Get the actual search results from the SearchResults component
    const searchResultsComponent = props.videoResults;

    if (!searchResultsComponent) {
      console.error('SearchResults component not available');
      downloadSearchError('Search component not ready');
      return;
    }

    if (!searchResultsComponent.videos) {
      console.error('No videos data exposed from SearchResults component');
      downloadSearchError('No search data available');
      return;
    }

    // Access the videos data from the exposed ref
    const videos = searchResultsComponent.videos;

    if (!videos || videos.length === 0) {
      console.error('No search results available to download');
      downloadSearchError('No search results to download');
      return;
    }

    // Create CSV headers
    const headers = [
      'Platform',
      'Video Code',
      'Video URL',
      'Thumbnail URL',
      'Duration (seconds)',
      'Publish Date',
      'Caption / Description',
      'Audio Title',
      'Audio ID',
      'Audio URL',
      'Nb Views',
      'Nb Likes',
      'Nb Comments',
      'Nb Shares',
      'Nb Saves / Favorites',
      'Engagement Rate per views',
      'Engagement Rate per followers',
      'Location',
      'Account ID',
      'Account Username',
      'Account Profile URL',
      'Account Name (display name)',
      'Account Verified',
      'Account Follower Count',
      'Account Following Count',
      'Account Total posts Count',
      'Account Bio',
      'Account Profile Picture URL',
    ];

    // Create CSV rows
    const rows = videos.map((video) => [
      video.platform,
      video.video_code,
      getUrlFromVideoId(video.video_id),
      video.thumbnail_url,
      video.duration,
      video.publish_date,
      video.caption,
      video.audio_id,
      video.audio_title,
      video.audio_url,
      video.nb_views,
      video.nb_likes,
      video.nb_comments,
      video.nb_shares,
      video.nb_saves,
      video.engagement_rate_per_views,
      video.engagement_rate_per_followers,
      video.location,
      video.account_id,
      video.account_username,
      video.account_profile_url,
      video.account_name,
      video.account_verified,
      video.account_follower_count,
      video.account_following_count,
      video.account_total_posts_count,
      video.account_bio,
      video.account_profile_picture_url
    ]);

    // Combine headers and rows
    const csvContent = [headers, ...rows]
        .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
        .join('\n');

    // Create blob with CSV data
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });

    // Create download link
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;

    // Set filename with searchType prefix and timestamp
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    link.download = `${props.searchType}_search_results_${timestamp}.csv`;

    // Trigger download
    document.body.appendChild(link);
    link.click();

    // Cleanup
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    downloadSearchSuccess(link.download);
  } catch (error) {
    console.error('Error downloading CSV:', error);
    downloadSearchError('Download failed');
  }
};

const downloadJson = () => {
  try {
    // Get the actual search results from the SearchResults component
    const searchResultsComponent = props.videoResults;

    if (!searchResultsComponent) {
      console.error('SearchResults component not available');
      downloadSearchError('Search component not ready');
      return;
    }

    if (!searchResultsComponent.videos) {
      console.error('No videos data exposed from SearchResults component');
      downloadSearchError('No search data available');
      return;
    }

    // Access the videos data from the exposed ref
    const videos = searchResultsComponent.videos;

    if (!videos || videos.length === 0) {
      console.error('No search results available to download');
      downloadSearchError('No search results to download');
      return;
    }

    // Create the data object to download
    const downloadData = {
      searchType: props.searchType || 'unknown',
      searchQuery: props.searchQuery || '',
      timestamp: new Date().toISOString(),
      totalVideos: videos.length,
      videos,
    };

    // Convert to JSON string with proper formatting
    const jsonString = JSON.stringify(downloadData, null, 2);

    // Create blob with JSON data
    const blob = new Blob([jsonString], { type: 'application/json' });

    // Create download link
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;

    // Set filename with searchType prefix and timestamp
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    link.download = `${props.searchType || 'unknown'}_search_results_${timestamp}.json`;

    // Trigger download
    document.body.appendChild(link);
    link.click();

    // Cleanup
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    downloadSearchSuccess(link.download);
  } catch (error) {
    console.error('Error downloading JSON:', error);
    downloadSearchError('Download failed');
  }
};
</script>
