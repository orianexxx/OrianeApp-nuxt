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
          Object.assign(this.token, res.data.token);
          Object.assign(this.user, res.data.user);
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
      Object.assign(this.token, {
        accessToken: '',
        idToken: '',
        refreshToken: '',
        issuedAt: null,
        expiresIn: 0,
        expiresAt: null,
      });
      Object.assign(this.user, {
        id: '',
        email: '',
        createdAt: null,
      });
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
