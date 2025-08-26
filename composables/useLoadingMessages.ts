export interface LoadingMessagesComposable {
  currentMessage: Readonly<Ref<string>>;
  isActive: Readonly<Ref<boolean>>;
  start: () => void;
  stop: () => void;
}

// Constants for loading message timing
const LOADING_MESSAGE_INTERVAL_MS = 1500;

export function useLoadingMessages(): LoadingMessagesComposable {
  const { t } = useI18n();
  const currentMessage = ref('');
  const isActive = ref(false);

  let messageInterval: NodeJS.Timeout | null = null;
  let currentIndex = 0;

  // Get internationalized loading messages
  const getLoadingMessages = (): string[] => [
    t('chat.loading.processing'),
    t('chat.loading.searching'),
    t('chat.loading.finding'),
    t('chat.loading.almostThere'),
  ];

  const start = (): void => {
    if (isActive.value) {
      return; // Already running
    }

    const messages = getLoadingMessages();
    currentIndex = 0;
    currentMessage.value = messages[currentIndex];
    isActive.value = true;

    // Start cycling through messages
    messageInterval = setInterval(() => {
      currentIndex = (currentIndex + 1) % messages.length;
      currentMessage.value = messages[currentIndex];
    }, LOADING_MESSAGE_INTERVAL_MS);
  };

  const stop = (): void => {
    if (messageInterval) {
      clearInterval(messageInterval);
      messageInterval = null;
    }
    isActive.value = false;
    currentMessage.value = '';
    currentIndex = 0;
  };

  // Cleanup on unmount
  onBeforeUnmount(() => {
    stop();
  });

  return {
    currentMessage: readonly(currentMessage),
    isActive: readonly(isActive),
    start,
    stop,
  };
}
