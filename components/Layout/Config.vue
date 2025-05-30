<template>
  <div class="fixed bottom-14 w-full flex items-center justify-center">
    <div
      class="z-50 h-10 bg-neutral-100/60 dark:bg-neutral-900/60 flex
        justify-center items-center border-gray-500/10 p-2 border rounded-full"
    >
      <LayoutTheme />
      <div v-if="auth.isAuth" class="ml-4">
        <UButton
          icon="i-heroicons-arrow-right-on-rectangle"
          variant="ghost"
          size="sm"
          class="text-gray-500 dark:text-gray-400 rounded-full"
          @click="auth.logout"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">

const { auth } = useStore();

</script>
