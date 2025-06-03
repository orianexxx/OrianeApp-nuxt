<template>
  <UApp
    class="transition-all duration-500 ease-in-out
      relative overflow-hidden min-h-screen"
  >
    <div class="transition-colors duration-300 ease-in-out">
      <NuxtLayout>
        <NuxtPage />
      </NuxtLayout>
    </div>
  </UApp>
</template>

<script setup>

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
