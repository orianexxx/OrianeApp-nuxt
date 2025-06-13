<template>
  <div
    class="shadow-big-up backdrop-blur-[20px] flex flex-col
      bg-white dark:bg-onyx75 rounded-4xl z-50 h-28"
  >
    <div class="w-full p-4">
      <input
        type="text"
        placeholder="Paste a video link or describe with text"
        class="flex-1 bg-transparent text-nobel dark:text-nobel placeholder-nobel
        dark:placeholder-nobel outline-none text-md font-normal p-[4px] w-full
          focus:outline-none focus:ring-0 focus:ring-offset-0 focus:border-none"
      >
    </div>
    <div class="w-full px-4 flex justify-end">
      <div class="flex gap-2 items-center">
        <div class="flex gap-2 rounded-full">
          <UIcon
            name="i-hugeicons-coins-02"
            class="h-4 w-4 text-black dark:text-white"
          />
          <span class="text-sm text-black dark:text-white">
            10
          </span>
        </div>
        <CommonBtnGray
          icon="i-hugeicons-arrow-up-02"
          :to="`/c/${genGuid()}`"
        />
      </div>
    </div>
  </div>
</template>
