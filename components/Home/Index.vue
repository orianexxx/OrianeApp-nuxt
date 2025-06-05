<template>
  <div class="flex flex-col items-center justify-center h-screen">
    <NuxtLayout name="header" />
    <h1>
      <span> {{ $t("welcome") }}</span>
    </h1>
    <UButton
      :to="`/c/${genGuid()}`"
      color="neutral"
      class="mt-4"
    >
      Start new chat
    </UButton>
  </div>
</template>
