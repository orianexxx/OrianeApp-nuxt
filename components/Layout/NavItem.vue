<template>
  <CommonBtnGhost
    :class="active ? 'bg-black10 dark:bg-white10' : ''"
    :to="to"
    :icon="icon"
    :label="label"
  />
</template>

<script setup lang="ts">
defineProps<{
  icon: string;
  label: string;
  to: string;
  active?: boolean;
}>();
</script>
