<template>
  <UButton
    variant="ghost"
    class="text-sm text-center rounded-full text-white dark:text-black py-2
      bg-black dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-200
      cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed
      disabled:bg-neutral-800 dark:disabled:bg-neutral-200 transition-all
      duration-300 ease-in-out"
  >
    <slot />
  </UButton>
</template>
