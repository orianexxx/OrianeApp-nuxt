<template>
  <UButton
    variant="ghost"
    class="text-sm text-center rounded-full text-white dark:text-black py-1
      hover:text-black dark:hover:text-white transition-all duration-300 ease-in-out
      bg-black dark:bg-white hover:bg-white dark:hover:bg-black
      border border-transparent hover:border-black dark:hover:border-white
      cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
    :ui="{
      leadingIcon: '!w-[20px] !h-[20px] text-white dark:text-black',
      trailingIcon: '!w-[20px] !h-[20px] text-white dark:text-black',
    }"
  >
    <slot />
  </UButton>
</template>
