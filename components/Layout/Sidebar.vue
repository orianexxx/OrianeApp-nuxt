<template>
  <div>
    <USlideover
      v-model:open="ui.isSidebarOpen"
      side="left"
      :overlay="false"
      :portal="true"
      :dismissible="false"
      :modal="false"
      :ui="{
        body: 'flex-1 overflow-y-auto p-2 sm:p-2',
        footer: 'p-4 sm:p-4',
      }"
      class="w-[300px] bg-white dark:bg-black divide-y-0"
    >
      <template #header>
        <div class="flex items-center justify-between w-full h-8">
          <LayoutLogo
            size="sm"
          />
          <CommonBtnHugeicon
            :icon="SidebarLeftIcon"
            color="primary"
            @click="ui.toggleSidebar"
          />
        </div>
      </template>
      <template #body>
        <div class="flex flex-col px-2 gap-1">
          <LayoutNavItem
            v-for="item in navItems"
            :key="item.label"
            :icon="item.icon"
            :icon-component="item.iconComponent"
            :label="item.label"
            :to="item.to"
            :active="route.path === item.to"
          />
        </div>
      </template>
      <template #footer>
        <div
          class="flex items-center w-full text-sm"
        >
          <LayoutNavItem
            :icon-component="CoinsIcon"
            :label="`${credits.toLocaleString()} ${$t('credits.remaining')}`"
            to="/credits"
            :active="route.path === '/credits'"
          />
        </div>
      </template>
    </USlideover>
    <div
      :class="ui.isSidebarOpen
        ? 'ml-[300px] w-[calc(100vw-300px)] h-screen'
        : 'w-screen h-screen'"
      class="flex flex-col items-center justify-center
      overflow-hidden transition-all duration-300 ease-in-out
      bg-white dark:bg-black text-black dark:text-white"
    >
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineAsyncComponent } from 'vue';
import { SidebarLeftIcon } from '@hugeicons/core-free-icons';

const UserIcon = defineAsyncComponent(() => import('~/components/Common/icons/UserIcon.vue'));
const ApiIcon = defineAsyncComponent(() => import('~/components/Common/icons/ApiIcon.vue'));
const SearchIcon = defineAsyncComponent(() => import('~/components/Common/icons/SearchIcon.vue'));
const CoinsIcon = defineAsyncComponent(() => import('~/components/Common/icons/CoinsIcon.vue'));
const SidebarIcon = defineAsyncComponent(() => import('~/components/Common/icons/SidebarIcon.vue'));
const { ui } = useStore();
const route = useRoute();

const credits = 9985; // TODO: get from API

const navItems = [
  {
    iconComponent: SearchIcon,
    label: 'New search',
    to: '/',
  },
  {
    iconComponent: UserIcon,
    label: 'My account',
    to: '/account',
  },
  {
    iconComponent: ApiIcon,
    label: 'API',
    to: '/api',
  },
];
</script>
