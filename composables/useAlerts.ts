export const useAlerts = () => {
  const toast = useToast();
  const { t } = useI18n();
  return {
    login: {
      success: () => toast.add({
        title: t('toast.login.success.title'),
        description: t('toast.login.success.desc'),
        icon: 'i-line-md-emoji-grin-filled',
        color: 'success',
      }),
      error: () => toast.add({
        title: t('toast.login.error.title'),
        description: t('toast.login.error.desc'),
        icon: 'i-line-md-alert-loop',
        color: 'error',
      }),
    },
    logout: {
      success: () => toast.add({
        title: t('toast.logout.success.title'),
        description: t('toast.logout.success.desc'),
        icon: 'i-heroicons-lock-closed-20-solid',
        color: 'success',
      }),
      error: () => toast.add({
        title: t('toast.logout.error.title'),
        description: t('toast.logout.error.desc'),
        icon: 'i-heroicons-lock-open-20-solid',
        color: 'error',
      }),
    },
  };
};
