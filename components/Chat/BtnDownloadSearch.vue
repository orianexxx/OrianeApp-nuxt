<template>
  <div
    @mouseenter="isHovering = true"
  >
    <UDropdownMenu
      v-model:open="isHovering"
      :items="items"
      :content="{
        align: 'center',
        side: 'bottom',
        sideOffset: 8,
      }"
      arrow
    >
      <CommonBtnIcon
        icon="i-hugeicons-square-arrow-down-03"
        class="bg-black10 hover:!bg-black20 dark:bg-white10 dark:hover:!bg-white20
        w-9 h-9 transition-all duration-300 ease-in-out"
      />
    </UDropdownMenu>
  </div>
</template>

<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui';

const { t } = useI18n();

const isHovering = ref(false);

const items = ref<DropdownMenuItem[]>([
  {
    label: t('chat.btnDownloadSearch.downloadCsv'),
    icon: 'i-hugeicons-csv-01',
  },
  {
    label: t('chat.btnDownloadSearch.downloadJson'),
    icon: 'i-hugeicons-code',
  },
]);
</script>
