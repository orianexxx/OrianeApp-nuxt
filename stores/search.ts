import type { SearchResultItem } from '~/server/api/schemas/search';

export const useSearchStore = defineStore('oriane.search', {
  persist: true,
  state: () => ({
    currentSearchQuery: '',
    currentSearchResults: [] as SearchResultItem[],
    searchLoading: false,
    searchError: null as string | null,
  }),
  actions: {
    setSearchResults(query: string, results: SearchResultItem[]) {
      this.currentSearchQuery = query;
      this.currentSearchResults = results;
      this.searchError = null;
    },
    setSearchLoading(loading: boolean) {
      this.searchLoading = loading;
    },
    setSearchError(error: string | null) {
      this.searchError = error;
    },
    clearSearch() {
      this.currentSearchQuery = '';
      this.currentSearchResults = [];
      this.searchError = null;
    },
  },
});
