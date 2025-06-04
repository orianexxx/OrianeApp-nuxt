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
      border border-transparent dark:border-transparent"
    :class="[
      size === 'xs'
        ? 'p-0.5'
        : size === 'sm'
          ? 'p-1'
          : size === 'md'
            ? 'p-1.5'
            : 'p-2',
    ]"
    :ui="{
      leadingIcon: size === 'xs'
        ? 'text-lg' : size === 'sm'
          ? 'text-base' : size === 'md'
            ? 'text-lg' : 'text-xl',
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
