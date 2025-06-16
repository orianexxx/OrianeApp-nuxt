export const useToasts = () => {
  const toast = useToast();

  let t: (key: string, ...args: unknown[]) => string;
  if (getCurrentInstance()) {
    ;({ t } = useI18n());
  } else {
    const { $i18n } = useNuxtApp();
    t = $i18n.t.bind($i18n);
  }

  return {
    auth: {
      login: {
        success: () => toast.add({
          title: t('toast.auth.login.success.title'),
          description: t('toast.auth.login.success.desc'),
          icon: 'i-line-md-emoji-grin-filled',
          color: 'success',
        }),
        error: () => toast.add({
          title: t('toast.auth.login.error.title'),
          description: t('toast.auth.login.error.desc'),
          icon: 'i-line-md-alert-loop',
          color: 'error',
        }),
      },
      logout: {
        success: () => toast.add({
          title: t('toast.auth.logout.success.title'),
          description: t('toast.auth.logout.success.desc'),
          icon: 'i-heroicons-lock-closed-20-solid',
          color: 'success',
        }),
        error: () => toast.add({
          title: t('toast.auth.logout.error.title'),
          description: t('toast.auth.logout.error.desc'),
          icon: 'i-heroicons-lock-open-20-solid',
          color: 'error',
        }),
      },
      middleware: {
        sessionExpired: () => toast.add({
          title: t('toast.auth.middleware.sessionExpired'),
          description: t('toast.auth.middleware.pleaseLoginAgain'),
          icon: 'i-hugeicons-circle-lock-02',
          color: 'error',
        }),
        sessionRefreshed: () => toast.add({
          title: t('toast.auth.middleware.sessionRefreshed'),
          description: t('toast.auth.middleware.remeberMeActivated'),
          icon: 'i-hugeicons-global-refresh',
          color: 'success',
        }),
      },
    },
  };
};
