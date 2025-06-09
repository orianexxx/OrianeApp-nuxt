export const useUIStore = defineStore('oriane.ui', {
  persist: true,
  state: () => ({
    key: 0,
    logoURL: 'https://oriane.xyz/',
    isDark: false,
    lang: 'es' as LangCode,
    isSidebarOpen: false,
    videoGrid: {
      animate: true,
      opacity: 1,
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
