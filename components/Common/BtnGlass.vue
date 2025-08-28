<template>
  <UButton
    variant="ghost"
    class="text-center rounded-full text-black dark:!text-white
      bg-white/50 dark:!bg-black/50 backdrop-blur-md
      hover:bg-white/60 dark:hover:!bg-black/60
      cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed
      transition-all duration-300 ease-in-out font-regular
      justify-center items-center p-[8px] border-none shadow-none"
    :ui="{
      leadingIcon: 'size-[20px]',

      trailingIcon: 'size-[20px]',
    }"
  >
    <slot />
  </UButton>
</template>
