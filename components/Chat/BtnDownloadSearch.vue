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
  console.log('videoResults', props.videoResults);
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
      'datetime',
      'platform',
      'code',
      'url',
      'number_of_frames',
      'max_score',
      'avg_score',
    ];

    // Create CSV rows
    const rows = videos.map((video) => {
      const [platform, code] = video.video_id.split('/');
      const url = getUrlFromVideoId(video.video_id) || '';

      // Try to get datetime from the first frame's created_at, or use current time
      let datetime = new Date().toISOString();
      if (video.frames.length > 0 && video.frames[0].payload?.created_at) {
        const createdAt = Number(video.frames[0].payload.created_at);
        datetime = new Date(createdAt * 1000).toISOString();
      }

      const maxScore = (video.max_score * 100).toFixed(2);
      const avgScore = (video.avg_score * 100).toFixed(2);

      return [
        datetime,
        platform,
        code,
        url,
        video.frames?.length || 0,
        maxScore,
        avgScore,
      ];
    });

    // Combine headers and rows
    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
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
    console.log('SearchResults component:', searchResultsComponent);

    if (!searchResultsComponent) {
      console.error('SearchResults component not available');
      downloadSearchError('Search component not ready');
      return;
    }

    // Debug logging for component structure (keep for debugging)
    console.log('Available properties:', Object.keys(searchResultsComponent));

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
