<template>
  <NuxtLink
    class="flex items-center justify-start w-fit rounded-full
      px-3 py-1.5 hover:bg-neutral-200 dark:hover:bg-neutral-800"
    :class="active ? 'bg-neutral-200 dark:bg-neutral-800' : ''"
    :to="to"
  >
    <UIcon
      :name="icon"
      class="h-4 w-4"
    />
    <span class="text-sm ml-3 pt-0.5">{{ label }}</span>
  </NuxtLink>
</template>

<script setup lang="ts">
defineProps<{
  icon: string;
  label: string;
  to: string;
  active?: boolean;
}>();
</script>
