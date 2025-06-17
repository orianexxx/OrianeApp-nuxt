<template>
  <CommonBtnIcon
    icon="i-heroicons-x-mark"
    class="!w-4 !h-4"
    @click="close"
  />
</template>

<script setup lang="ts">
defineProps<{
  close: () => void;
}>();
</script>
