<template>
  <div class="flex items-center justify-center">
    <img
      :src="ui.isDark ? '/oriane-white.svg' : '/oriane-black.svg'"
      alt="Oriane logo"
      class="w-5 h-5"
    >
  </div>
</template>

<script setup lang="ts">
const { ui } = useStore();
</script>
