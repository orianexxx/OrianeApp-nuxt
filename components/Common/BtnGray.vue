<template>
  <UButton
    variant="ghost"
    class="text-sm text-center rounded-full text-black dark:text-white py-2
      bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-900
      cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed
      disabled:bg-neutral-200 dark:disabled:bg-neutral-800 transition-all
      duration-300 ease-in-out"
    :ui="{
      leadingIcon: 'size-4',
      trailingIcon: 'size-4',
    }"
  >
    <slot />
  </UButton>
</template>
