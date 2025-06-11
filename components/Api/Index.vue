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
            <CommonBtnHugeicon
              :icon="LinkSquare01Icon"
              :label="$t('api.documentation')"
              to="/api/docs"
              target="_blank"
            >
              {{ $t('api.documentation') }}
            </CommonBtnHugeicon>
          </div>
        </div>
        <div class="text-center mb-12">
          <p class="text-neutral-500 text-lg my-12">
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
import { LinkSquare01Icon } from '@hugeicons/core-free-icons';

const { auth } = useStore();
</script>
