<template>
  <div class="fixed top-10 left-20 w-24 z-50 p-2 border text-center">
    <div class="flex items-center justify-between w-full">
      <LayoutLogo
        size="sm"
        class="p-2"
      />
      <div class="h-8 border" />
      <CommonBtnIcon
        icon="i-hugeicons-sidebar-left"
        @click="ui.toggleSidebar"
      />
    </div>
  </div>
  <USlideover
    v-model:open="ui.isSidebarOpen"
    :ui="{
      content: 'w-44',
      footer: 'justify-end',
    }"
    :overlay="false"
    side="left"
  >
    <UButton
      label="Open"
      color="neutral"
      variant="subtle"
    />

    <template #header>
      <div class="flex items-center justify-between w-full">
        <LayoutLogo />
        <UButton
          variant="ghost"
          icon="i-hugeicons-sidebar-left"
          class="text-black dark:text-white"
          @click="ui.toggleSidebar"
        />
      </div>
    </template>
    <template #body>
      <LayoutBtnTheme />
      <LayoutBtnLang />
    </template>
  </USlideover>
</template>

<script setup lang="ts">
const { ui } = useStore();
</script>
