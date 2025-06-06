<template>
  <div class="flex items-center justify-center">
    <img
      :src="ui.isDark ? '/oriane-white.svg' : '/oriane-black.svg'"
      alt="Oriane logo"
      :class="[
        size === 'xs'
          ? 'w-4 h-4'
          : size === 'sm'
            ? 'w-5 h-5'
            : size === 'md'
              ? 'w-6 h-6'
              : 'w-7 h-7',
      ]"
    >
  </div>
</template>

<script setup lang="ts">
defineProps<{
  size?: 'xs' | 'sm' | 'md' | 'lg';
}>();
const { ui } = useStore();
</script>
