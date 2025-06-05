<template>
  <div class="flex flex-col items-center justify-center h-screen">
    <NuxtLayout name="header" />
    <h1>
      <span> {{ $t("welcome") }}</span>
    </h1>
    <div class="relative mx-auto" style="max-width: 770px;">
          <div 
            class="bg-[#1A1A1A]/75 backdrop-blur-sm rounded-2xl shadow-xl flex flex-col" 
            style="height: 117px; padding: 8px;"
          >
            <div class="flex items-center flex-1 px-4">
              <div class="flex items-center justify-center mr-4 text-white">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
              </div>
              <input 
                type="text" 
                placeholder="Add a video, paste a video link or describe with text"
                class="flex-1 bg-transparent text-white placeholder-gray-300 outline-none text-lg font-normal"
              />
            </div>
            
            <div class="px-4 py-2 flex justify-end">
              <div class="flex items-center space-x-2 text-gray-300">
                <div class="w-6 h-6 rounded-full border border-gray-400 flex items-center justify-center">
                  <span class="text-sm">10</span>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m18 15-6-6-6 6"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
    <UButton
      :to="`/c/${genGuid()}`"
      color="neutral"
      class="mt-4"
    >
      Start new chat
    </UButton>
  </div>
</template>
