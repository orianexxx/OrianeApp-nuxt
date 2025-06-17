<template>
  <CommonBtnIcon
    icon="i-hugeicons-close-01"
    class="rounded-full !w-3 !h-3 p-[3px] transition-all duration-300 ease-in-out"
    @click="close"
  />
</template>

<script setup lang="ts">
defineProps<{
  close: () => void;
}>();
</script>
