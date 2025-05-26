<template>
  <UPopover  id="btn-theme-colors" key="btn-th-colors" class="z-50" :ui="{ content: `bg-${ui.background}`, header: `bg-${ui.background}`}">
    <CommonBtnIcon icon="i-heroicons-paint-brush-solid" class="rounded-full" />
    <template #content>
      <UCard :class="`!bg-${ui.background} dark:!bg-${ui.background}`">
        <template #header>
          <div class="w-full text-sm mb-2">
            Theme Colors
          </div>
          <div class="flex justify-between w-full text-xs">
            <div>
              Primary
            </div>
            <LayoutThemeBtnColorPrimary />
          </div>
          <div class="flex justify-between w-full text-xs">
            <div>
              Secondary
            </div>
            <LayoutThemeBtnColorSecondary />
          </div>
          <div class="flex justify-between w-full text-xs">
            <div>
              Background
            </div>
            <LayoutThemeBtnColorBg />
          </div>
        </template>

        <template #footer>

          <div class="flex justify-between items-center p-2">
            <span class="text-sm text-neutral-700 dark:text-neutral-300">
              <span class="text-red-500">R</span>
              <span class="text-green-500">G</span>
              <span class="text-blue-500">B</span>
              <span class="pl-8">
                {{ ui.trunOnRGB ? 'ON' : 'OFF' }}
              </span>
            </span>
            <USwitch v-model="ui.trunOnRGB" />
          </div>
          <div class="flex justify-between items-center p-2">
            <span class="text-sm text-neutral-700 dark:text-neutral-300 mr-2">
              {{ $t('flashlight') }}
              <span class="pl-[9px]">{{ ui.flashlight ? 'ON' : 'OFF' }}</span>
            </span>
            <USwitch v-model="ui.flashlight" class="" />
          </div>
        </template>
      </UCard>
    </template>
  </UPopover>
</template>

<script setup lang="ts">

const { ui } = useStore();

</script>