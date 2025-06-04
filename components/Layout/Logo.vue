<template>
  <div class="flex items-center justify-center">
    <img
      :src="ui.isDark ? '/Oriane.svg' : '/Oriane-black.svg'"
      alt="Oriane logo"
      :class="[
        size === 'xs'
          ? 'w-4 h-4'
          : size === 'sm'
            ? 'w-6 h-6'
            : size === 'md'
              ? 'w-8 h-8'
              : 'w-10 h-10',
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
