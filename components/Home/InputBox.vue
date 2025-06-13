<template>
  <div
    class="shadow-big-up backdrop-blur-[20px] flex flex-col
      bg-white dark:bg-onyx75 rounded-4xl z-50 pb-[16px]"
  >
    <div class="w-full p-4">
      <input
        type="text"
        :placeholder="$t('home.inputBox.placeholder')"
        class="flex-1 bg-transparent text-nobel dark:text-nobel placeholder-nobel
        dark:placeholder-nobel outline-none text-md font-normal p-[4px] w-full
          focus:outline-none focus:ring-0 focus:ring-offset-0 focus:border-none"
      >
    </div>
    <div class="w-full px-4 flex justify-end">
      <CommonBtnGray
        icon="i-hugeicons-arrow-up-02"
        :to="`/c/${genGuid()}`"
      />
    </div>
  </div>
</template>
