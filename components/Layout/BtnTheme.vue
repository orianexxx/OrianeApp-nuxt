<template>
  <ClientOnly>
    <UPopover class="z-50">
      <CommonBtnIcon
        :icon="themeIcon"
      />
      <template #content>
        <div class="p-1">
          <div class="my-1 transform">
            <UButton
              variant="ghost"
              :icon="iconSun"
              class="text-sm text-center rounded-full text-black dark:text-white"
              :class="colorMode.preference === 'light' ? `!text-primary` : ''"
              @click="setTheme('light')"
            />
          </div>
          <div class="my-1 transform">
            <UButton
              variant="ghost"
              :icon="iconMoon"
              class="text-sm text-center rounded-full text-black dark:text-white"
              :class="colorMode.preference === 'dark' ? `!text-primary` : ''"
              @click="setTheme('dark')"
            />
          </div>
          <div class="border-b my-1 border-neutral-300 dark:border-neutral-700" />
          <div class="my-1 transform">
            <UButton
              variant="ghost"
              :icon="iconSystem"
              class="text-sm text-center rounded-full text-black dark:text-white"
              :class="colorMode.preference === 'system' ? `!text-primary` : ''"
              @click="setTheme('system')"
            />
          </div>
        </div>
      </template>
    </UPopover>
  </ClientOnly>
</template>

<script setup lang="ts">
const iconSun = 'i-hugeicons-sun-03';
const iconMoon = 'i-hugeicons-moon-02';
const iconSystem = 'i-hugeicons-computer';

const { ui } = useStore();
const colorMode = useColorMode();
const systemDarkMode = ref(
  window.matchMedia('(prefers-color-scheme: dark)').matches,
);

if (!colorMode.preference) {
  colorMode.preference = 'system';
}

const themeIcon = computed(() => {
  if (colorMode.preference === 'system') {
    return systemDarkMode.value
      ? iconMoon
      : iconSun;
  }
  return colorMode.preference === 'dark'
    ? iconMoon
    : iconSun;
});

const setTheme = (mode: ThemeMode) => {
  colorMode.preference = mode;
  systemDarkMode.value = window.matchMedia(
    '(prefers-color-scheme: dark)').matches;
  ui.isDark = mode === 'dark' || (mode === 'system' && systemDarkMode.value);
};

setTheme(colorMode.preference as ThemeMode);

type MediaQueryListEventHandler = (ev: MediaQueryListEvent) => void;
const updateSystemTheme: MediaQueryListEventHandler = (event) => {
  systemDarkMode.value = event.matches;
};

onMounted(() => {
  if (import.meta.client) {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addEventListener('change', updateSystemTheme);
  }
});

watchEffect(() => {
  ui.isDark = colorMode.preference === 'dark'
    || (colorMode.preference === 'system' && systemDarkMode.value);
});
</script>
