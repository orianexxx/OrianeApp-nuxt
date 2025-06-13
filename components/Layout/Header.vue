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
      <header
        v-if="route.path !== '/'"
        class="absolute top-0 left-0 w-full h-[75px] border-b border-neutral-200
          dark:border-neutral-800 text-left flex items-center justify-start
          px-4 transition-all duration-300 ease-in-out bg-white dark:bg-black
          text-black dark:text-white"
      >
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
          <CommonBtnGray
            size="sm"
            icon="i-hugeicons-sidebar-left"
            class="bg-neutral-200 dark:bg-neutral-800 mx-2"
            @click="ui.toggleSidebar"
          />
          <CommonBtnGray
            size="sm"
            icon="i-hugeicons-search-01"
            class="bg-neutral-200 dark:bg-neutral-800 mx-2"
            @click="() => navigateTo('/')"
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
      </header>
      <div
        v-else
        class="absolute top-3 left-10 z-50 p-2 shadow shadow-neutral-200
          dark:shadow-neutral-800 rounded-2xl transition-all duration-300 ease-in-out
          bg-white dark:bg-black"
        :class="ui.isSidebarOpen ? 'ml-36' : 'ml-0'"
      >
        <div class="flex items-center justify-between w-full space-x-3 px-1">
          <LayoutLogo
            size="sm"
            class="p-2"
          />
          <div class="h-6 border-l border-neutral-200 dark:border-neutral-800" />
          <CommonBtnIcon
            size="sm"
            icon="i-hugeicons-sidebar-left"
            class="bg-neutral-200 dark:bg-neutral-800 mx-2"
            @click="ui.toggleSidebar"
          />
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
const { ui } = useStore();
const route = useRoute();
</script>
