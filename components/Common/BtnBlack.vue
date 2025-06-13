<template>
  <UButton
    variant="ghost"
    class="text-sm text-center rounded-full !text-white dark:!text-black p-[8px]
      transition-all duration-300 ease-in-out !bg-black dark:!bg-white hover:opacity-80
      border border-transparent hover:border-black dark:hover:border-white
      cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
    :ui="{
      leadingIcon: '!w-[20px] !h-[20px] !text-white dark:!text-black',
      trailingIcon: '!w-[20px] !h-[20px] !text-white dark:!text-black',
    }"
  >
    <slot />
  </UButton>
</template>
