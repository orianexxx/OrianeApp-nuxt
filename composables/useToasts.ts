export const useToasts = () => {
  const toast = useToast();
  const { auth } = useStore();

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
          description: t('toast.auth.login.success.description', {
            name: auth.user.firstName || auth.user.email,
          }),
          icon: 'i-line-md-emoji-grin-filled',
          color: 'success',
        }),
        error: () => toast.add({
          title: t('toast.auth.login.error.title'),
          description: t('toast.auth.login.error.description'),
          icon: 'i-line-md-alert-loop',
          color: 'error',
        }),
      },
      logout: {
        success: () => toast.add({
          title: t('toast.auth.logout.success.title'),
          description: t('toast.auth.logout.success.description'),
          icon: 'i-heroicons-lock-closed-20-solid',
          color: 'success',
        }),
        error: () => toast.add({
          title: t('toast.auth.logout.error.title'),
          description: t('toast.auth.logout.error.description'),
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
    chat: {
      downloadVideoSuccess: (name: string) => toast.add({
        title: t('toast.chat.downloadVideo.success'),
        description: name,
        icon: 'i-heroicons-cloud-arrow-down-16-solid',
        color: 'success',
      }),
      downloadVideoError: (name: string) => toast.add({
        title: t('toast.chat.downloadVideo.error'),
        icon: 'i-heroicons-cloud-arrow-down-16-solid',
        description: name,
        color: 'error',
      }),
      downloadSearchSuccess: (name: string) => toast.add({
        title: t('toast.chat.downloadSearch.success'),
        description: name,
        icon: 'i-heroicons-cloud-arrow-down-16-solid',
        color: 'success',
      }),
      downloadSearchError: (name: string) => toast.add({
        title: t('toast.chat.downloadSearch.error'),
        icon: 'i-heroicons-cloud-arrow-down-16-solid',
        description: name,
        color: 'error',
      }),
      searchFailed: () => toast.add({
        title: t('toast.chat.search.failed'),
        description: t('toast.chat.search.failedDescription'),
        icon: 'i-heroicons-magnifying-glass-16-solid',
        color: 'error',
      }),
      searchRateLimited: () => toast.add({
        title: t('toast.chat.search.rateLimited'),
        description: t('toast.chat.search.rateLimitedDescription'),
        icon: 'i-heroicons-clock-16-solid',
        color: 'warning',
      }),
      searchComponentError: () => toast.add({
        title: t('toast.chat.search.componentError'),
        description: t('toast.chat.search.componentErrorDescription'),
        icon: 'i-heroicons-exclamation-triangle-16-solid',
        color: 'error',
      }),
      searchNetworkError: () => toast.add({
        title: t('toast.chat.search.networkError'),
        description: t('toast.chat.search.networkErrorDescription'),
        icon: 'i-heroicons-signal-slash-16-solid',
        color: 'error',
      }),
      searchRetrying: () => toast.add({
        title: t('toast.chat.search.retrying'),
        description: t('toast.chat.search.retryingDescription'),
        icon: 'i-heroicons-arrow-path-16-solid',
        color: 'info',
      }),
    },
    api: {
      getKeysError: () => toast.add({
        title: t('toast.api.getKeysError'),
        description: t('toast.api.getKeysErrorDescription'),
        icon: 'i-hugeicons-key-01',
        color: 'error',
      }),
      keyCreated: () => toast.add({
        title: t('toast.api.keyCreated'),
        description: t('toast.api.keyCreatedDescription'),
        icon: 'i-hugeicons-key-01',
        color: 'success',
      }),
      keyVerified: () => toast.add({
        title: t('toast.api.keyVerified'),
        description: t('toast.api.keyVerifiedDescription'),
        icon: 'i-hugeicons-key-01',
        color: 'success',
      }),
      keyVerificationFailed: () => toast.add({
        title: t('toast.api.keyVerificationFailed'),
        description: t('toast.api.keyVerificationFailedDescription'),
        icon: 'i-hugeicons-key-01',
        color: 'error',
      }),
      keyRemoved: () => toast.add({
        title: t('toast.api.keyRemoved'),
        description: t('toast.api.keyRemovedDescription'),
        icon: 'i-hugeicons-key-01',
        color: 'success',
      }),
      keyIdCopied: () => toast.add({
        title: t('toast.api.keyIdCopied'),
        description: t('toast.api.keyIdCopiedDescription'),
        icon: 'i-hugeicons-key-01',
        color: 'success',
      }),
      keySecretCopied: () => toast.add({
        title: t('toast.api.keySecretCopied'),
        description: t('toast.api.keySecretCopiedDescription'),
        icon: 'i-hugeicons-key-01',
        color: 'success',
      }),
      keyDeleted: () => toast.add({
        title: t('toast.api.keyDeleted'),
        description: t('toast.api.keyDeletedDescription'),
        icon: 'i-hugeicons-key-01',
        color: 'success',
      }),
      keyDeletionFailed: () => toast.add({
        title: t('toast.api.keyDeletionFailed'),
        description: t('toast.api.keyDeletionFailedDescription'),
        icon: 'i-hugeicons-key-01',
        color: 'error',
      }),
    },
  };
};
