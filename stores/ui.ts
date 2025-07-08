export const useUIStore = defineStore('oriane.ui', {
  persist: true,
  state: () => ({
    key: 0,
    isDark: true,
    lang: 'es' as LangCode,
    isSidebarOpen: false,
    videoGrid: {
      show: true,
      animate: true,
      opacity: 1,
      numColumns: 7,
      phoneWidth: 9,
      phoneHeight: 14,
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
      return this.key;
    },
    toggleSidebar() {
      this.isSidebarOpen = !this.isSidebarOpen;
      return this.isSidebarOpen;
    },
    toggleTheme() {
      this.isDark = !this.isDark;
      useColorMode().preference = this.isDark ? 'dark' : 'light';
      return useColorMode().preference;
    },
  },
});
