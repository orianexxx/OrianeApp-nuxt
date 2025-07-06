<template>
  <div
    class="shadow-big-up backdrop-blur-[20px] flex flex-col
      bg-white/60 dark:bg-onyx75 rounded-4xl z-50 pb-[16px]"
  >
    <div class="w-full p-4">
      <input
        ref="searchInput"
        v-model="searchQuery"
        type="text"
        :placeholder="$t('home.inputBox.placeholder')"
        :disabled="isSearching"
        class="flex-1 bg-transparent text-black/90 dark:text-white/90
        placeholder-black/50 dark:placeholder-white/50 outline-none
          text-md font-normal p-[4px] w-full focus:outline-none focus:ring-0
          focus:ring-offset-0 focus:border-none focus:bg-transparent
          disabled:opacity-50"
        @keyup.enter="handleSearch"
      >
    </div>
    <div class="w-full px-4 flex justify-between items-center">
      <!-- File upload button -->
      <div class="flex items-center space-x-2">
        <input
          ref="fileInput"
          type="file"
          multiple
          accept="image/*,video/*"
          class="hidden"
          @change="handleFileUpload"
        >
        <CommonBtnGray
          icon="i-hugeicons-upload-04"
          :disabled="isUploading"
          :class="{ 'animate-pulse': isUploading }"
          @click="triggerFileUpload"
        >
          {{ isUploading ? $t('home.inputBox.uploading') : $t('home.inputBox.upload') }}
        </CommonBtnGray>
      </div>
      
      <!-- Search button -->
      <CommonBtnGray
        :icon="isSearching ? 'i-hugeicons-loading-03' : 'i-hugeicons-arrow-up-02'"
        :disabled="!searchQuery.trim() || isSearching"
        :class="{ 'animate-spin': isSearching }"
        @click="handleSearch"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
interface SearchResult {
  id: string;
  score: number;
  payload: Record<string, unknown>;
}

defineShortcuts({
  'ctrl+k': () => {
    searchInput.value?.focus();
  },
  'enter': () => {
    handleSearch();
  },
});

const emit = defineEmits(['searchStarted', 'searchCompleted', 'searchError']);
const { t } = useI18n();
const { auth } = useStore();

const searchQuery = ref('');
const isSearching = ref(false);
const isUploading = ref(false);
const searchInput = ref<HTMLInputElement>();
const fileInput = ref<HTMLInputElement>();

const handleSearch = async () => {
  const query = searchQuery.value.trim();
  if (!query || isSearching.value) return;

  searchQuery.value = t('home.inputBox.searching', { searchQuery: query });

  isSearching.value = true;
  emit('searchStarted', query);

  try {
    const results = await $fetch<SearchResult[]>('/api/core/search/text', {
      method: 'POST',
      body: {
        prompt: query,
        limit: 10,
      },
      headers: {
        Authorization: `Bearer ${auth.token.accessToken}`,
      },
    });

    emit('searchCompleted', results);

    // Navigate to chat page with search query using random UUID
    await navigateTo(`/c/${genGuid()}?text=${encodeURIComponent(query)}`);
  } catch (error: unknown) {
    console.error('Search failed:', error);
    const errorMessage = (error as Error).message || 'Search failed. Please try again.';
    emit('searchError', errorMessage);
  } finally {
    isSearching.value = false;
  }
};

const triggerFileUpload = () => {
  fileInput.value?.click();
};

const handleFileUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement;
  const files = target.files;
  
  if (!files || files.length === 0) return;
  
  isUploading.value = true;
  
  try {
    const formData = new FormData();
    
    // Add all selected files to FormData
    Array.from(files).forEach(file => {
      formData.append('files', file);
    });
    
    const response = await $fetch('/api/core/content/add', {
      method: 'POST',
      body: formData,
      headers: {
        Authorization: `Bearer ${auth.token.accessToken}`,
      },
    });
    
    console.log('Upload successful:', response);
    
    // Reset file input
    if (fileInput.value) {
      fileInput.value.value = '';
    }
    
    // Show success message (you can customize this)
    // emit('uploadCompleted', response);
    
  } catch (error: unknown) {
    console.error('Upload failed:', error);
    const errorMessage = (error as Error).message || 'Upload failed. Please try again.';
    // emit('uploadError', errorMessage);
  } finally {
    isUploading.value = false;
  }
};

// Focus input on mount
onMounted(() => {
  searchInput.value?.focus();
});
</script>
