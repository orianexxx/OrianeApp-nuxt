<template>
  <UButton
    variant="ghost"
    class="focus:outline-transparent focus-visible:outline-0
      disabled:cursor-not-allowed disabled:opacity-75
      flex-shrink-0 font-medium rounded-full text-md gap-x-1.5
      text-black dark:text-white align-middle focus-visible:ring-0
      bg-transparent flex items-center justify-center
      hover:bg-black10 dark:hover:bg-white10
      border border-transparent dark:border-transparent
      cursor-pointer focus:outline-none focus:ring-0 ring-0"
    :class="[
      size === 'xs'
        ? 'p-1'
        : size === 'sm'
          ? 'p-1.5'
          : size === 'md'
            ? 'p-2'
            : 'p-3',
    ]"
    :ui="{
      leadingIcon: 'w-[20px] h-[20px] ' + size === 'xs'
        ? 'text-[10px]' : size === 'sm'
          ? 'text-[12px]' : size === 'md'
            ? 'text-[14px]' : 'text-[16px]',
      trailingIcon: '!w-[20px] !h-[20px] ' + size === 'xs'
        ? 'text-[10px]' : size === 'sm'
          ? 'text-[12px]' : size === 'md'
            ? 'text-[14px]' : 'text-[16px]',
    }"
  >
    <slot />
  </UButton>
</template>

<script setup lang="ts">
defineProps<{
  size?: 'xs' | 'sm' | 'md' | 'lg';
}>();
</script>
