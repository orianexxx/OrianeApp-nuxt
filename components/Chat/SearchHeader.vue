<template>
  <header
    class="flex w-full items-center justify-between"
    role="banner"
    aria-label="Search results header"
  >
    <!-- Search Information Section -->
    <section class="flex-1 min-w-0">
      <!-- Search Title -->
      <div class="-ml-1">
        <h1 :class="['truncate', searchTitleClass]">
          <template v-if="isTextSearch">
            <span class="italic">"</span>{{ searchTitle }}<span
              class="italic"
            >"</span>
          </template>
          <template v-else>
            {{ searchTitle }}
          </template>
        </h1>
      </div>

      <!-- Search Status Badge -->
      <div
        role="status"
        :aria-live="isSearching ? 'polite' : 'off'"
      >
        <!-- Loading State -->
        <div
          class="text-start text-sm mt-1 -mb-1 opacity-70"
          aria-label="Search in progress"
        >
          <span
            v-if="isSearching"
            class="shimmer-text inline-block"
          >
            {{ currentLoadingMessage }}
          </span>
          <span
            v-else
            :aria-label="`Found ${resultCount} search results`"
          >
            {{ resultCount }} {{ $t('chat.resultsFound') }}
          </span>
        </div>
        <!-- Results Count -->
      </div>
    </section>

    <!-- Actions Section -->
    <aside class="flex-shrink-0 ml-4 pr-4">
      <ChatBtnDownloadSearch
        v-if="hasSearchResults"
        :search-type="searchType"
        :search-query="searchQuery"
        :video-results="searchResults"
        aria-label="Download search results"
      />
    </aside>
  </header>
</template>

<script setup lang="ts">
const props = defineProps<{
  searchQuery?: string;
  searchType?: SearchType;
  isSearching: boolean;
  currentLoadingMessage: string;
  resultCount: number;
  searchResults?: SearchResults;
}>();

const { t: $t } = useI18n();

// Computed properties for search title logic
const searchTitle = computed(() => {
  switch (props.searchType) {
    case 'text':
      return props.searchQuery || '';
    case 'image':
      return $t('chat.header.imageSearch');
    case 'video':
      return $t('chat.header.videoSearch');
    default:
      return '';
  }
});

const searchTitleClass = computed(() => {
  return props.searchType === 'text' ? 'text-base' : 'font-semibold';
});

const isTextSearch = computed(() => props.searchType === 'text');

const hasSearchResults = computed(() => {
  return !!props.searchResults;
});
</script>

<style scoped>
/* ===========================================
   LOADING ANIMATIONS
   =========================================== */

/* Shimmer text effect for search loading states */
.shimmer-text {
  background: linear-gradient(
    90deg,
    rgba(0, 0, 0, 0.4) 0%,
    rgba(0, 0, 0, 0.8) 50%,
    rgba(0, 0, 0, 0.4) 100%
  );
  background-size: 200% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  animation: shimmer-text 2s ease-in-out infinite;
}

@keyframes shimmer-text {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

/* ===========================================
   DARK MODE OVERRIDES
   =========================================== */

/* Dark mode shimmer text */
.dark .shimmer-text {
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.4) 0%,
    rgba(255, 255, 255, 0.9) 50%,
    rgba(255, 255, 255, 0.4) 100%
  );
  background-size: 200% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
}

/* ===========================================
   LAYOUT UTILITIES
   =========================================== */

/* Ensure search title truncates properly on small screens */
h1.truncate {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
