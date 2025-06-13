<template>
  <NuxtLink
    class="flex items-center justify-start w-fit rounded-full
      px-[8px] py-[8px] hover:bg-black10 dark:hover:bg-white10
      transition-all duration-300 ease-in-out"
    :class="active ? 'bg-black10 dark:bg-white10' : ''"
    :to="to"
  >
    <UIcon
      :name="icon"
      :ui="{
        leadingIcon: 'size-[20px]',
        trailingIcon: 'size-[20px]',
      }"
    />
    <span class="text-sm ml-2">{{ label }}</span>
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
