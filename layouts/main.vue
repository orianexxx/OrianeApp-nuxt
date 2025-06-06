<template>
  <div class="bg-white dark:bg-black text-black dark:text-white">
    <LayoutSidebar>
      <transition name="fade">
        <div
          v-show="route.path === '/'"
          class="absolute inset-0 overflow-hidden transition-all duration-300
            ease-in-out"
          :class="ui.isSidebarOpen ? 'ml-40 w-[calc(100vw-10rem)]' : 'w-screen'"
        >
          <LayoutBgVideoGrid />
        </div>
      </transition>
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
  transition: opacity 1s ease-in-out;
  transition-delay: 1s;
}
.fade-leave-active {
  transition: opacity 0.5s ease-in-out;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
