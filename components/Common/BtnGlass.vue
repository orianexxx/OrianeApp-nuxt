<template>
  <UButton
    variant="ghost"
    class="text-center rounded-full text-black dark:!text-white
      bg-white/60 dark:!bg-black/60 backdrop-blur-md
      hover:bg-white/70 dark:hover:!bg-black/70
      cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed
      transition-all duration-300 ease-in-out font-regular
      justify-center items-center p-[8px]"
    :ui="{
      leadingIcon: 'size-[20px]',
      trailingIcon: 'size-[20px]',
    }"
  >
    <slot />
  </UButton>
</template>
