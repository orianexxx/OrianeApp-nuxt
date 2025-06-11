<template>
  <div class="z-50 transition-all duration-300 ease-in-out">
    <transition
      name="fade"
      mode="out-in"
      appear
      enter-active-class="transition-opacity duration-400 ease-in-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-400 ease-in-out"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <CommonHeader v-if="route.path !== '/'">
        <div
          class="flex items-center justify-start w-52 space-x-3 px-1 transition-all
            duration-300 ease-in-out"
          :class="ui.isSidebarOpen ? 'pl-20' : 'pl-0'"
        >
          <LayoutLogo
            size="sm"
            class="p-2"
          />
          <div class="h-6 border-l border-neutral-200 dark:border-neutral-800" />
          <CommonBtnHugeicon
            :icon="SidebarLeftIcon"
            color="primary"
            @click="ui.toggleSidebar"
          />
          <CommonBtnHugeicon
            :icon="Search01Icon"
            color="primary"
            @click="ui.toggleSidebar"
          />
          <div
            class="h-[75px] ml-4 border-l border-neutral-200 dark:border-neutral-800"
          />
        </div>
        <div
          class="transition-all duration-[250ms] ease-in-out"
          :class="ui.isSidebarOpen ? 'pl-32 w-[calc(100vw-20rem)]' : 'pl-0'"
        >
          <slot />
        </div>
      </CommonHeader>
      <div
        v-else
        class="absolute top-0 left-0 h-16 w-full z-50 px-4 py-2
        transition-all duration-300 ease-in-out items-center
          bg-white dark:bg-black"
        :class="ui.isSidebarOpen ? 'hidden' : 'ml-0'"
      >
        <div
          class="flex items-center gap-4 rounded-[16px] px-4
         py-2 bg-white dark:bg-black w-fit shadow"
        >
          <LayoutLogo
            size="sm"
          />
          <div class="h-6 border-l border-neutral-200 dark:border-neutral-800" />
          <CommonBtnHugeicon
            :icon="SidebarLeftIcon"
            color="primary"
            @click="ui.toggleSidebar"
          />
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { SidebarLeftIcon, Search01Icon } from '@hugeicons/core-free-icons';

const { ui } = useStore();
const route = useRoute();
</script>
