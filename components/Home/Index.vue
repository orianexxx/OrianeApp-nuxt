<template>
  <div class="flex flex-col items-center justify-center h-screen">
    <NuxtLayout name="header" />
    <h1 class="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-8">
      Find videos
    </h1>
    <div
      class="relative mx-auto"
      style="width: 770px;"
    >
      <div
        class="home-custom-shadow flex flex-col"
        style="height: 117px; padding: 8px;"
      >
        <div class="flex items-center flex-1 px-4">
          <div class="flex items-center justify-center mr-4 text-white">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <line
                x1="12"
                y1="5"
                x2="12"
                y2="19"
              />
              <line
                x1="5"
                y1="12"
                x2="19"
                y2="12"
              />
            </svg>
          </div>
          <input
            type="text"
            placeholder="Add a video, paste a video link or describe with text"
            class="flex-1 bg-transparent text-[#B3B3B3] placeholder-gray-300 outline-none text-lg font-normal"
          >
        </div>

        <div class="px-4 py-2 flex justify-end">
          <div class="flex items-center space-x-2 text-gray-300">
            <UIcon
              variant="ghost"
              name="i-hugeicons-coins-02"
              class="h-4 w-4"
            />
            <span class="text-sm">
              10
            </span>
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
      </div>
    </div>
  </div>
</template>

<style scoped>
.home-custom-shadow {
  box-shadow: 0px -276px 77px rgba(0, 0, 0, 0.01),
    0px -177px 71px rgba(0, 0, 0, 0.07),
    0px -99px 60px rgba(0, 0, 0, 0.25),
    0px -44px 44px rgba(0, 0, 0, 0.42),
    0px -11px 24px rgba(0, 0, 0, 0.49);
  background: rgba(56, 56, 56, 0.75);
  backdrop-filter: blur(20px);
  border-radius: 16px;
}
</style>
