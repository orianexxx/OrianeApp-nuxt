<template>
  <UButton
    variant="ghost"
    class="text-md font-regular text-center rounded-full text-primary dark:text-primary py-2
      bg-black10 dark:bg-white10 hover:bg-black30 dark:hover:bg-white30
      cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed
      disabled:bg-neutral-200 dark:disabled:bg-neutral-800 transition-all
      duration-300 ease-in-out"
    :ui="{
      leadingIcon: 'size-5',
      trailingIcon: 'size-5',
    }"
  >
    <slot />
  </UButton>
</template>
