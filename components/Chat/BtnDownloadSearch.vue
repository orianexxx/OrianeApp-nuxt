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
        icon="i-hugeicons-square-arrow-down-03"
        class="bg-black10 hover:!bg-black20 dark:bg-white10 dark:hover:!bg-white20
        w-9 h-9 transition-all duration-300 ease-in-out"
      />
    </UDropdownMenu>
  </div>
</template>

<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui';

interface Frame {
  id: string;
  score: number;
  frame_path: string;
  payload: {
    frame_second: number;
    [key: string]: unknown;
  };
}

interface VideoResult {
  video_id: string;
  avg_score: number;
  max_score: number;
  video_path: string;
  frames: Frame[];
  responsed_in: number;
}

const props = defineProps<{
  searchType?: 'text' | 'image' | 'video';
  searchQuery?: string;
  videoResults: Ref<{ videos: VideoResult[] }>;
}>();

const { t } = useI18n();

const { chat: chatToasts } = useToasts();
const { downloadSearchSuccess, downloadSearchError } = chatToasts;

const isHovering = ref(false);

const items = computed<DropdownMenuItem[]>(() => {
  let hasResults = props.videoResults?.videos?.length > 0;

  // Fallback: try accessing as a ref if direct access doesn't work
  if (!hasResults && props.videoResults?.videos?.value?.length > 0) {
    hasResults = true;
  }

  console.log('Checking for results:', {
    videoResults: props.videoResults,
    videos: props.videoResults?.videos,
    hasResults,
  });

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
      return;
    }

    if (!searchResultsComponent.videos) {
      console.error('No videos data exposed from SearchResults component');
      return;
    }

    // Access the videos data from the exposed ref
    let videos = searchResultsComponent.videos as VideoResult[];

    // Fallback: try accessing as a ref if direct access doesn't work
    if (!videos && searchResultsComponent.videos?.value) {
      videos = searchResultsComponent.videos.value as VideoResult[];
    }

    if (!videos || videos.length === 0) {
      console.error('No search results available to download');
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
        datetime = new Date(video.frames[0].payload.created_at * 1000).toISOString();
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
    downloadSearchError(link.download);
  }
};

const downloadJson = () => {
  try {
    // Get the actual search results from the SearchResults component
    const searchResultsComponent = props.videoResults;
    console.log('SearchResults component:', searchResultsComponent);

    if (!searchResultsComponent) {
      console.error('SearchResults component not available');
      return;
    }

    // Try to access any property that might contain video data
    for (const key of Object.keys(searchResultsComponent)) {
      const value = searchResultsComponent[key];
      console.log(`Property ${key}:`, value);
      if (Array.isArray(value) && value.length > 0 && value[0]?.video_id) {
        console.log(`Found videos in property ${key}:`, value);
      }
    }

    if (!searchResultsComponent.videos) {
      console.error('No videos data exposed from SearchResults component');
      return;
    }

    // Access the videos data from the exposed ref
    let videos = searchResultsComponent.videos as VideoResult[];

    // Fallback: try accessing as a ref if direct access doesn't work
    if (!videos && searchResultsComponent.videos?.value) {
      videos = searchResultsComponent.videos.value as VideoResult[];
    }

    if (!videos || videos.length === 0) {
      console.error('No search results available to download');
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
    downloadSearchError(link.download);
  }
};
</script>
