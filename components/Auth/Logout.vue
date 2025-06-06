<template>
  <NuxtLayout name="default">
    <div class="flex items-center justify-center h-screen">
      {{ $t('auth.loggingOut') }}
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
const { auth } = useStore();

onMounted(() => {
  setTimeout(() => {
    auth.logout();
  }, 1000);
});
</script>
