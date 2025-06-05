<template>
  <USlideover
    v-model:open="ui.isSidebarOpen"
    side="left"
    :overlay="false"
    :portal="true"
    :dismissible="false"
    :modal="false"
    :ui="{
      content: 'w-80 bg-white dark:bg-black p-2 sm:p-2 sm:shadow-none',
      body: 'border-none p-2 sm:p-2',
      footer: 'border-none justify-end',
      header: 'border-none p-2 sm:p-2 min-h-10',
    }"
  >
    <template #header>
      <div class="flex items-center justify-between w-full h-10">
        <LayoutLogo
          size="sm"
          class="pt-0.5"
        />
        <CommonBtnIcon
          size="sm"
          icon="i-hugeicons-sidebar-left"
          @click="ui.toggleSidebar"
        />
      </div>
    </template>
    <template #body>
      <div class="mt-6">
        <LayoutNavItem
          v-for="item in navItems"
          :key="item.label"
          :icon="item.icon"
          :label="item.label"
          :to="item.to"
          :active="route.path === item.to"
        />
      </div>
    </template>
    <template #footer>
      <div
        class="flex items-center justify-center w-full text-sm"
      >
        <LayoutNavItem
          icon="i-hugeicons-coins-02"
          :label="`${credits.toLocaleString()} ${$t('credits.remaining')}`"
          to="/credits"
          :active="route.path === '/credits'"
        />
      </div>
    </template>
  </USlideover>
  <div
    :class="ui.isSidebarOpen ? 'ml-80 w-[calc(100vw-20rem)]' : 'w-screen'"
    class="h-full max-h-screen flex flex-col items-center justify-center
      overflow-hidden transition-all duration-300 ease-in-out"
  >
    <div
      class="absolute top-3 left-10 z-50 p-2 shadow shadow-neutral-200
      dark:shadow-neutral-800 rounded-2xl transition-all duration-300 ease-in-out"
      :class="ui.isSidebarOpen ? 'ml-36' : 'ml-0'"
    >
      <div class="flex items-center justify-between w-full space-x-3 px-1">
        <LayoutLogo
          size="sm"
          class="p-2"
        />
        <div class="h-8 border-l border-neutral-200 dark:border-neutral-800" />
        <CommonBtnIcon
          size="sm"
          icon="i-hugeicons-sidebar-left"
          class="bg-neutral-200 dark:bg-neutral-800 mx-2"
          @click="ui.toggleSidebar"
        />
      </div>
    </div>
    <div
      class="w-screen h-screen flex flex-col items-center justify-center
      bg-white dark:bg-black text-black dark:text-white"
    >
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
const { ui } = useStore();
const route = useRoute();

const credits = 9985; // TODO: get from API

const navItems = [
  {
    icon: 'i-hugeicons-search-01',
    label: 'New search',
    to: '/',
  },
  {
    icon: 'i-hugeicons-user',
    label: 'My account',
    to: '/account',
  },
  {
    icon: 'i-hugeicons-source-code',
    label: 'API',
    to: '/api',
  },
];
</script>
