<template>
  <UButton
    variant="ghost"
    class="text-sm text-center rounded-full text-black dark:!text-white p-[8px]
      bg-black10 dark:bg-white10 hover:bg-black20 dark:hover:bg-white20
      cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed
      transition-all duration-300 ease-in-out !font-regular
      hover:dark:!border-none hover:!border-none !border-none"
    :ui="{
      leadingIcon: 'size-[20px]',
      trailingIcon: 'size-[20px]',
    }"
  >
    <slot />
  </UButton>
</template>
