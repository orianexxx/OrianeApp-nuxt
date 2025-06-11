<template>
  <div class="bg-white dark:bg-black text-black dark:text-white">
    <LayoutSidebar>
      <div
        class="absolute inset-0 overflow-hidden transition-all duration-300
          ease-in-out"
        :class="[
          ui.isSidebarOpen ? 'ml-[300px] w-[calc(100vw-300px)]' : 'w-screen',
          route.path === '/' ? 'opacity-100' : 'opacity-0 pointer-events-none',
        ]"
      >
        <LayoutBgVideoGrid />
      </div>
      <slot />
    </LayoutSidebar>
  </div>
</template>

<script setup lang="ts">
const route = useRoute();
const { ui } = useStore();
</script>

<style scoped>
.fade-enter-active {
  transition: opacity 0.3s ease-in-out;
  transition-delay: 0s;
}
.fade-leave-active {
  transition: opacity 0.3s ease-in-out;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
