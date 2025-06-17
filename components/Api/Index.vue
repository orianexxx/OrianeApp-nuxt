<template>
  <div class="flex flex-col items-start justify-start w-full h-full">
    <NuxtLayout name="header">
      {{ $t('api.title') }}
    </NuxtLayout>
    <UContainer>
      <div class="py-6 px-12 w-full">
        <div
          class="flex flex-row justify-between items-center mb-6 pb-2 border-b-1
            border-black10 dark:border-white10"
        >
          <div class=" flex justify-end max-h-20 space-x-2">
            <h1 class="text-lg">
              {{ $t('api.apiKeys') }}
            </h1>
            <CommonBtnReload
              :loading="pending"
              class="mt-0.5"
              @refresh="refresh"
            />
          </div>
          <CommonBtnGhost
            icon="i-hugeicons-link-square-01"
            :label="$t('api.documentation')"
            to="/api/docs"
            target="_blank"
            class="hover:bg-transparent -mb-2"
          />
        </div>
        <div
          v-if="apiKeys && apiKeys.data?.length === 0"
          class="text-center mb-12"
        >
          <p class="text-black30 dark:text-white30 text-md my-12">
            {{ $t('api.createFirstKey') }}
          </p>
        </div>
        <div v-else-if="pending">
          <CommonSpinner class="my-28" />
        </div>
        <div
          v-else-if="error"
          class="flex flex-col items-center justify-center py-16"
        >
          <UIcon
            name="i-mdi-dinosaur-pixel"
            class="size-8"
          />
          <p class="text-black30 dark:text-white30 text-md mt-4">
            {{ $t('api.error') }}
          </p>
          <p class="text-black30 dark:text-white30 text-sm mt-2">
            {{ $t('api.errorDescription') }}
          </p>
        </div>
        <div
          v-else
          class="flex flex-col space-y-4 mb-10"
        >
          <ApiKeyItem
            v-for="key in apiKeys?.data"
            :key="key.id"
            :item="key"
            @delete="deleteKey"
          />
        </div>
        <div class="flex flex-row justify-between items-center">
          <ApiNewKey @refresh="refresh" />
          <CommonBtnGray
            icon="i-hugeicons-whatsapp"
            @click="goToWhatsapp(`Hey Yuri, I'm ${
              auth.user.firstName
                ? `${auth.user.firstName} ${auth.user.lastName}`
                : auth.user.email}
                from the Oriane App. I have a question about the API Keys.`)"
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
const toasts = useToasts();

const {
  data: apiKeys,
  error,
  pending,
  refresh,
} = useLazyFetch<ApiKeysResponse>('/api/app/keys', {
  headers: {
    Authorization: `Bearer ${auth.token.accessToken}`,
  },
});
watch(error, toasts.api.getKeysError);

const deleteKey = async (id: string) => {
  try {
    const res = await $fetch(`/api/app/keys/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${auth.token.accessToken}`,
      },
    });
    if (res) {
      refresh();
    }
  } catch (err) {
    console.error(err);
  }
};

function goToWhatsapp(message: string) {
  const url = `https://wa.me/14155550123?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank');
}
</script>
