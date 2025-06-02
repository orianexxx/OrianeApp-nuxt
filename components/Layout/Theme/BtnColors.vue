<template>
  <UPopover class="z-50" :ui="{ content: `!bg-${ui.color.background} dark:!bg-${ui.color.background} rounded-lg` }">
    <CommonBtnIcon icon="i-heroicons-paint-brush-solid" class="rounded-full" />
    <template #content>
      <UCard
        variant="subtle"
        :ui="{
          header: `bg-${ui.color.background} dark:bg-${ui.color.background} rounded-t-lg`,
          body: `bg-${ui.color.background} dark:bg-${ui.color.background}`,
          footer: `bg-${ui.color.background} dark:bg-${ui.color.background} rounded-b-lg`,
          root: `border border-${ui.color.primary} dark:border-${ui.color.primary} divide-${ui.color.primary} dark:divide-${ui.color.primary}`,
        }"
      >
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