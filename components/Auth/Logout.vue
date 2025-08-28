<template>
  <div
    class="flex flex-col items-center justify-center w-screen h-screen
      bg-white dark:bg-black text-black dark:text-white"
  >
    <div class="text-lg opacity-80">
      {{ $t('auth.loggingOut') }}
    </div>
    <div
      v-if="userName"
      class="text-lg opacity-90"
    >
      {{ userName }}
    </div>
  </div>
</template>

<script setup lang="ts">
const { auth } = useStore();

const userName = auth.user.firstName || '';

onMounted(() => {
  setTimeout(() => {
    auth.logout();
  }, 1000);
});
</script>
