<template>
  <UContainer class="flex flex-col items-center justify-center w-full h-full">
    <NuxtLayout name="header" />
    <h1 class="text-xl font-medium text-white dark:text-white mb-4 z-50">
      {{ $t('home.title') }}
    </h1>
    <div
      class="relative w-full max-w-[770px] h-fit"
    >
      <HomeInputBox />
    </div>
  </UContainer>
</template>
