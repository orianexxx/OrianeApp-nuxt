<template>
  <UButton
    variant="ghost"

    class="focus:outline-transparent focus-visible:outline-0

    disabled:cursor-not-allowed disabled:opacity-75

    flex-shrink-0 font-regular rounded-[16px] text-sm gap-x-1.5

    text-neutral-900 dark:text-neutral-100

    align-middle dark:focus-visible:ring-primary-400

    bg-white10 backdrop-blur-[20px] flex items-center justify-center

    hover:bg-white dark:hover:bg-neutral-800

    border border-transparent dark:border-transparent

    cursor-pointer focus:outline-none focus:ring-0 ring-0"
  >
    <slot />
  </UButton>
</template>
