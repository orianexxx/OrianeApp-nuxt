<template>
  <div class="flex flex-col items-center justify-center w-full h-full">
    <NuxtLayout name="header">
      {{ $t('api.title') }}
    </NuxtLayout>
    <UContainer class="w-full max-w-[770px] mx-auto -mt-12">
      <div class="p-6">
        <div
          class="flex flex-row justify-between items-center mb-6 pb-2 border-b-1
            border-black10 dark:border-white10"
        >
          <h1 class="text-lg">
            {{ $t('api.apiKeys') }}
          </h1>
          <div class=" flex flex-col justify-end">
            <CommonBtnGhost
              icon="i-hugeicons-link-square-01"
              :label="$t('api.documentation')"
              to="/api/docs"
              target="_blank"
              class="hover:bg-transparent -mb-2"
            />
          </div>
        </div>
        <div class="text-center mb-12">
          <p class="text-black30 dark:text-white30 text-md my-12">
            {{ $t('api.createFirstKey') }}
          </p>
        </div>
        <div class="flex flex-row justify-between items-center">
          <ApiNewKey />
          <CommonBtnGray
            icon="i-hugeicons-whatsapp"
            @click="goToWhatsapp(`Hey Yuri, I'm ${
              auth.user.firstName
                ? `${auth.user.firstName} ${auth.user.lastName}`
                : auth.user.email} from the Oriane App.
                I have a question about the API Keys.`)"
          >
            {{ $t('api.whatsappBtn') }}
          </CommonBtnGray>
        </div>
      </div>
    </UContainer>
  </div>
</template>

<script setup lang="ts">
const { auth } = useStore();
</script>
