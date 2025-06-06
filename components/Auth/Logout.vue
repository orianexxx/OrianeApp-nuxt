<template>
  <div
    class="flex flex-col items-center justify-center w-screen h-screen
     bg-white dark:bg-black text-black dark:text-white"
  >
    <div class="text-lg font-semibold">
      {{ $t('auth.loggingOut') }}
    </div>
  </div>
</template>

<script setup lang="ts">
const { auth } = useStore();

onMounted(() => {
  setTimeout(() => {
    auth.logout();
  }, 1000);
});
</script>
