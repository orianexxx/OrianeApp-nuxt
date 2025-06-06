<template>
  <UApp class="transition-all duration-500 ease-in-out">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
<style>
.page-enter-active,
.page-leave-active
.layout-enter-active,
.layout-leave-active {
  transition: all 0.6s;
}
.page-enter-from,
.page-leave-to,
.layout-enter,
.layout-leave-active {
  opacity: 0;
}
</style>
