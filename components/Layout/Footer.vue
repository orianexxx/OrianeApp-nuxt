<template>
  <footer
    class="bg-transparent fixed bottom-0 w-full flex items-center
      justify-center h-28"
  >
    <div class="flex flex-col items-center justify-center">
      <div class="flex items-center justify-center w-96 mb-4 space-x-2">
        <LayoutBtnLang />
        <LayoutBtnTheme />
      </div>
      <div
        class="text-sm opacity-70 mx-2 flex text-black dark:text-white
          hover:dark:text-white hover:text-black"
      >
        <span class="sm:block hidden">
          © {{ year }} {{ $t('footer.copyright') }}
        </span>
        <span class="sm:block hidden">
          &nbsp;v.{{ version }} <span v-if="versionLabel">({{ versionLabel }})</span>
        </span>
        <UTooltip
          :text="`${$t('footer.copyright')}`"
          class="sm:hidden block cursor-pointer"
        >
          <span>
            © {{ year }} v.{{ version }}
          </span>
        </UTooltip>
      </div>
      <div class="!hidden">
        <UIcon name="i-hugeicons-reload" />
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
const { public: { version, versionLabel } } = useRuntimeConfig();
const year = new Date().getFullYear();
</script>
