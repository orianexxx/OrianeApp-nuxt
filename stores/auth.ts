export const useAuthStore = defineStore('oriane.auth', {
  persist: true,
  state: (): AuthState => ({
    isAuth: false,
    token: {
      accessToken: '',
      idToken: '',
      refreshToken: ''
    },
    user: {
      id: '',
      email: '',
      type: '',
      createdAt: null
    }
  }),
  actions: {
    logout () {
      this.isAuth = false;
      this.token = {
        accessToken: '',
        idToken: '',
        refreshToken: ''
      };
      this.user = {
        id: '',
        email: '',
        type: '',
        createdAt: null
      };
      navigateTo('/login');
    }
  }
});
