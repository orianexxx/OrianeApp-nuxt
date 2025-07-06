export const useAuthStore = defineStore('oriane.auth', {
  persist: true,
  state: (): AuthState => ({
    _debug: true,
    isAuth: false,
    rememberMe: false,
    lastVerified: null,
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
      sub: '',
      email: '',
      firstName: '',
      lastName: '',
      organization: '',
      organizationId: '',
      createdAt: null,
    },
  }),
  actions: {
    async login(email: string, password: string) {
      try {
        const res = await $fetch<AuthLoginRes>('/api/app/auth/login', {
          method: 'POST',
          body: { email, password },
        });
        if (res?.success) {
          Object.assign(this.token, res.data.token);
          Object.assign(this.user, res.data.user);
          this.lastVerified = new Date();
          this.isAuth = true;
          return true;
        }
        throw new Error(res.message);
      } catch (error: unknown) {
        console.error({ error });
        const err = error as { data?: {
          data?: { code?: string; session?: string; email?: string };
        }; };
        if (err?.data?.data?.code === 'NEW_PASSWORD_REQUIRED') {
          navigateTo({
            path: '/change-password',
            query: {
              session: err.data.data.session,
              email: err.data.data.email,
            },
          });
        }
        if (this._debug) {
          console.error(error);
        }
      }
      return false;
    },
    logout() {
      this.isAuth = false;
      this.lastVerified = null;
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
        sub: '',
        email: '',
        firstName: '',
        lastName: '',
        organization: '',
        organizationId: '',
        createdAt: null,
      });
      navigateTo('/login');
    },
    async validateToken() {
      if (!this.token.accessToken) {
        return false;
      }
      try {
        const validToken = await $fetch<boolean>('/api/app/auth/validate-token', {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.token.accessToken}`,
          },
        });
        if (validToken) {
          this.isAuth = true;
          this.lastVerified = new Date();
          return true;
        }
      } catch (error) {
        if (this._debug) {
          console.error(error);
        }
      }
      this.logout();
      return false;
    },
    async changePassword(params: {
      session: string;
      email: string;
      newPassword: string;
    }) {
      try {
        const res = await $fetch<{ success: boolean; message: string }>(
          '/api/app/auth/change-password',
          {
            method: 'POST',
            body: params,
          },
        );
        if (res?.success) {
          return true;
        }
        throw new Error(res.message);
      } catch (error) {
        if (this._debug) {
          console.error(error);
        }
        return false;
      }
    },
    async forgotPassword(
      params: { email: string },
    ): Promise<{ success: boolean; message: string } | Error> {
      try {
        return await $fetch<{ success: boolean; message: string }>(
          '/api/app/auth/forgot-password',
          {
            method: 'POST',
            body: params,
          },
        );
      } catch (error) {
        if (this._debug) {
          console.error(error);
        }
        return error as Error;
      }
    },
    async resetPassword(params: {
      email: string;
      code: string;
      newPassword: string;
    }) {
      try {
        const res = await $fetch<{ success: boolean; message: string }>(
          '/api/app/auth/reset-password',
          {
            method: 'POST',
            body: params,
          },
        );
        if (res?.success) {
          return true;
        }
        throw new Error(res.message);
      } catch (error) {
        if (this._debug) {
          console.error(error);
        }
        return false;
      }
    },
    async refreshToken() {
      if (!this.token.refreshToken) {
        return false;
      }
      try {
        const res = await $fetch<{
          success: boolean;
          message: string;
          data?: {
            token: {
              accessToken: string;
              idToken: string;
              issuedAt: Date;
              expiresIn: number;
              expiresAt: Date;
            };
          };
        }>('/api/app/auth/refresh-token', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${this.token.refreshToken}`,
          },
          body: {
            refreshToken: this.token.refreshToken,
            username: this.user.sub,
          },
        });
        if (res?.success && res.data?.token) {
          Object.assign(this.token, {
            ...res.data.token,
            refreshToken: this.token.refreshToken,
          });

          this.lastVerified = new Date();
          this.isAuth = true;
          return true;
        }
        throw new Error(res.message);
      } catch (error: unknown) {
        const err = error as { statusCode?: number; data?: { code?: string } };
        if (err?.statusCode === 401 || err?.data?.code === 'NotAuthorizedException') {
          this.logout();
        }
        if (this._debug) {
          console.error(error);
        }
      }
      return false;
    },
  },
});
