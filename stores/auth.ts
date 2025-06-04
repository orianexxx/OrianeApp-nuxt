export const useAuthStore = defineStore('oriane.auth', {
  persist: true,
  state: (): AuthState => ({
    isAuth: false,
    token: {
      accessToken: '',
      idToken: '',
      refreshToken: '',
      issuedAt: null,
      expiresIn: 0,
      expiresAt: null,
    },
    user: {
      id: '',
      email: '',
      createdAt: null,
    },
  }),
  actions: {
    async login(email: string, password: string) {
      try {
        const res = await $fetch<AuthLoginRes>('/api/auth/login', {
          method: 'POST',
          body: { email, password },
        });
        if (res?.success) {
          this.isAuth = true;
          this.token.accessToken = res.data.token.accessToken;
          this.token.idToken = res.data.token.idToken;
          this.token.refreshToken = res.data.token.refreshToken;
          this.token.issuedAt = res.data.token.issuedAt;
          this.token.expiresIn = res.data.token.expiresIn;
          this.token.expiresAt = res.data.token.expiresAt;
          this.user.id = res.data.user.id;
          this.user.email = res.data.user.email;
          this.user.createdAt = res.data.user.createdAt;
          console.log('login success');
          return true;
        }
        throw new Error(res.message);
      } catch (error) {
        console.error(error);
      }
      return false;
    },
    logout() {
      this.isAuth = false;
      this.token = {
        accessToken: '',
        idToken: '',
        refreshToken: '',
        issuedAt: null,
        expiresIn: 0,
        expiresAt: null,
      };
      this.user = {
        id: '',
        email: '',
        createdAt: null,
      };
      navigateTo('/login');
    },
    async validateToken() {
      if (!this.token.accessToken) {
        return false;
      }
      try {
        const validToken = await $fetch<boolean>('/api/auth/validate-token', {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.token.accessToken}`,
          },
        });
        console.log('validToken', validToken);
        if (validToken) {
          this.isAuth = true;
          return true;
        }
      } catch (error) {
        console.error(error);
      }
      this.logout();
      return false;
    },
  },
});
