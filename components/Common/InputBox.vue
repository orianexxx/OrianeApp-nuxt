<template>
  <UContainer
    class="shadow-big-up flex flex-col gap-4 bg-onyx75 rounded-4xl
    h-[117px] p-[16px]"
  >
    <div class="flex flex-1 p-1">
      <input
        type="text"
        placeholder="Paste a video link or describe with text"
        class="flex-1 bg-transparent text-primary placeholder-nobel
              outline-none text-md font-normal focus:outline-none focus:ring-0
              focus:ring-offset-0 focus:border-none"
      >
    </div>
    <div class="flex justify-end">
      <div
        class="w-[556px]"
      />
      <div class="flex gap-2">
        <div class="flex gap-2">
          <UIcon
            variant="ghost"
            name="i-hugeicons-coins-02"
            class="h-4 w-4 text-nobel"
          />
          <span class="text-sm">
            10
          </span>
        </div>

        <NuxtLink
          class="flex items-center justify-start rounded-full home-custom-shadow
                px-1.5 py-1.5 hover:bg-neutral-200 dark:hover:bg-neutral-800"
          to="/credits"
        >
          <UIcon
            variant="ghost"
            name="i-hugeicons-arrow-up-02"
            class="h-4 w-4"
          />
        </NuxtLink>
      </div>
    </div>
  </ucontainer>
</template>
