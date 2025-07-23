<template>
  <div class="flex items-center justify-center">
    <CommonBtnGray
      class="!bg-black30 dark:!text-white30"
      :label="`${label} ${Math.round(progress) === 100
        ? '100%'
        : `${progress.toFixed(decimals)}%`}`"
      :loading="loading"
    />
  </div>
</template>

<script setup lang="ts">
defineProps<{
  label: string;
  progress: number;
  loading?: boolean;
  decimals?: number;
}>();
</script>
