<template>
  <UButton
    variant="ghost"
    class="focus:outline-transparent focus-visible:outline-0
      disabled:cursor-not-allowed disabled:opacity-75
      flex-shrink-0 font-medium rounded-full text-sm gap-x-1.5
      text-neutral-900 dark:text-neutral-100
      focus-visible:ring-inset focus-visible:ring-2
      focus-visible:ring-primary-500 align-middle
      dark:focus-visible:ring-primary-400
      bg-transparent flex items-center justify-center
      hover:bg-neutral-100 dark:hover:bg-neutral-800
      border border-transparent dark:border-transparent
      cursor-pointer"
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
      leadingIcon: size === 'xs'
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
