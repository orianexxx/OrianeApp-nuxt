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
    <div class="w-full px-4 flex justify-end">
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
const searchInput = ref<HTMLInputElement>();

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

// Focus input on mount
onMounted(() => {
  searchInput.value?.focus();
});
</script>
