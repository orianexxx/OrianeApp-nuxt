/**
 * Composable to manage single active frames popover
 * Ensures only one frames popover is open at a time
 */

const activePopoverId = ref<string | null>(null);

export const useFramesPopover = (id: string) => {
  const isActive = computed(() => activePopoverId.value === id);

  const activate = () => {
    activePopoverId.value = id;
  };

  const deactivate = () => {
    if (activePopoverId.value === id) {
      activePopoverId.value = null;
    }
  };

  const deactivateAll = () => {
    activePopoverId.value = null;
  };

  return {
    isActive: readonly(isActive),
    activate,
    deactivate,
    deactivateAll,
  };
};
