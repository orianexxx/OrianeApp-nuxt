<template>
  <UApp class="transition-all duration-500 ease-in-out">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>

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
