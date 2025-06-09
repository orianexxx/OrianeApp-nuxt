export const useUIStore = defineStore('oriane.ui', {
  persist: true,
  state: () => ({
    key: 0,
    logoURL: 'https://oriane.xyz/',
    isDark: true,
    lang: 'es' as LangCode,
    isSidebarOpen: false,
    videoGrid: {
      show: true,
      animate: true,
      opacity: 0.9,
      numColumns: 7,
      phoneAspectWidth: 9,
      phoneAspectHeight: 16,
      scrollDurationSec: 300,
      screensPerColumn: 1.5,
      itemPadding: 32,
      borderRadius: 16,
      borderWidth: 1,
    },
  }),
  actions: {
    rerender() {
      this.key++;
    },
    toggleSidebar() {
      this.isSidebarOpen = !this.isSidebarOpen;
    },
  },
});
