<template>
  <div class="flex flex-col items-center justify-center w-full h-full">
    <NuxtLayout name="header">
      {{ $t('api.title') }}
    </NuxtLayout>
    <UContainer class="w-96 sm:w-[770px] mx-auto -mt-12">
      <div class="p-6">
        <div
          class="flex flex-row justify-between items-center mb-6 pb-2 border-b-1
            border-neutral-200 dark:border-neutral-800"
        >
          <h1 class="text-2xl font-bold">
            {{ $t('api.apiKeys') }}
          </h1>
          <div class="flex items-center space-x-2">
            <NuxtLink
              class="flex items-center space-x-2 p-2"
              to="/api/docs"
              target="_blank"
            >
              <UIcon
                name="i-hugeicons-link-square-01"
                class="h-4 w-4"
              />
              <span class="text-sm">{{ $t('api.documentation') }}</span>
            </NuxtLink>
          </div>
        </div>

        <div class="text-center mb-12">
          <p class="text-neutral-500 text-lg my-12">
            {{ $t('api.createFirstKey') }}
          </p>
        </div>

        <div class="flex flex-row justify-between items-center">
          <CommonBtnGray
            icon="i-hugeicons-add-01"
            to="/api/keys/create"
          >
            {{ $t('api.create') }}
          </CommonBtnGray>
          <CommonBtnGray
            icon="i-hugeicons-whatsapp"
            @click="gotoWhatsapp('I want to top up my credits balance')"
          >
            {{ $t('api.whatsappBtn') }}
          </CommonBtnGray>
        </div>
      </div>
    </UContainer>
  </div>
</template>
