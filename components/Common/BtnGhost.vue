<template>
  <UButton
    variant="ghost"
    class="text-sm text-center rounded-full text-black dark:text-white py-2
      bg-white dark:bg-black hover:bg-neutral-200 dark:hover:bg-neutral-800
      cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed
      disabled:bg-white disabled:dark:bg-black transition-all
      duration-300 ease-in-out"
    :ui="{
      leadingIcon: 'size-4',
      trailingIcon: 'size-4',
    }"
  >
    <slot />
  </UButton>
</template>
