<template>
  <div
    class="bg-white dark:bg-black text-black dark:text-white w-screen h-screen"
  >
    <LayoutSidebar>
      <div
        class="absolute inset-0 overflow-hidden transition-all duration-300
          ease-in-out"
        :class="[
          ui.isSidebarOpen ? 'ml-40 w-[calc(100vw-10rem)]' : 'w-screen',
          route.path === '/' ? 'opacity-100' : 'opacity-0 pointer-events-none',
        ]"
      >
        <LayoutBgVideoGrid />
      </div>
      <div class="overflow-y-auto w-full h-full">
        <slot />
      </div>
    </LayoutSidebar>
  </div>
</template>

<script setup lang="ts">
const route = useRoute();
const { ui } = useStore();

const triggerSidebar = (event: KeyboardEvent) => {
  if (event.ctrlKey && event.code === 'Space') {
    event.preventDefault();
    event.stopPropagation();
    ui.toggleSidebar();
  }
};

const triggerTheme = (event: KeyboardEvent) => {
  if (event.ctrlKey && event.code === 'KeyL') {
    event.preventDefault();
    event.stopPropagation();
    ui.toggleTheme();
  }
};

const triggerNewSearch = (event: KeyboardEvent) => {
  if (event.ctrlKey && event.shiftKey && event.code === 'KeyS') {
    event.preventDefault();
    event.stopPropagation();
    if (route.path !== '/') {
      navigateTo('/');
    }
  }
};

onMounted(() => {
  document.addEventListener('keydown', triggerSidebar);
  document.addEventListener('keydown', triggerTheme);
  document.addEventListener('keydown', triggerNewSearch);
});

onBeforeUnmount(() => {
  document.removeEventListener('keydown', triggerSidebar);
  document.removeEventListener('keydown', triggerTheme);
  document.removeEventListener('keydown', triggerNewSearch);
});
</script>

<style scoped>
.fade-enter-active {
  transition: opacity 0.6s ease-in-out;
  transition-delay: 0s;
}
.fade-leave-active {
  transition: opacity 0.6s ease-in-out;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
