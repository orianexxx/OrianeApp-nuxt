<template>
  <div
    class="w-screen h-screen flex flex-col items-center justify-center
    bg-white dark:bg-black text-black dark:text-white"
  >
    <LayoutSidebar v-if="auth.isAuth" />
    <slot />
    <LayoutFooter v-if="!auth.isAuth" />
  </div>
</template>

<script setup lang="ts">
const { auth } = useStore();
</script>
