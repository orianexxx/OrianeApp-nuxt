<template>
  <div
    class="flex flex-col items-center justify-center w-screen h-screen
      bg-white dark:bg-black text-black dark:text-white"
  >
    <div class="text-lg">
      {{ $t('auth.loggingOut') }}
    </div>
    <div
      v-if="auth.user?.firstName"
      class="text-lg"
    >
      {{ auth.user.firstName }}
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
