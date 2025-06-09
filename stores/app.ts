export const useAppStore = defineStore('oriane.app', {
  persist: false,
  state: () => ({
    balance: 0,
  }),
});
