<template>
  <UApp
    class="transition-all duration-500 ease-in-out
      relative overflow-hidden min-h-screen"
    :class="`!bg-${ui.background} dark:!bg-${ui.background}`"
  >
    <CommonCursorLight
      :color="ui.primary"
      :turn-light="ui.flashlight"
    />
    <div class="transition-colors duration-300 ease-in-out">
      <NuxtLayout>
        <NuxtPage />
      </NuxtLayout>
    </div>
    <UNotifications />
  </UApp>
</template>

<script setup>

const { ui } = useStore();

</script>

<style>
/* body {
  font-family: 'Orbitron', sans-serif;
} */
.page-enter-active,
.page-leave-active {
  transition: all 0.6s;
}
.page-enter-from,
.page-leave-to {
  opacity: 0;
}
</style>
