<template>
  <div class="flex items-center justify-center">
    <img
      :src="ui.isDark ? '/Oriane.svg' : '/Oriane-black.svg'"
      alt="Oriane logo"
      class="w-8 h-8"
    >
  </div>
</template>

<script setup lang="ts">
const { ui } = useStore();
</script>
