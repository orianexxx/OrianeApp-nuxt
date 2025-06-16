<template>
  <div class="flex flex-col items-center justify-center w-full h-full">
    <NuxtLayout name="header">
      {{ $t('api.title') }}
    </NuxtLayout>
    <UContainer>
      <div class="py-6 px-12 w-full">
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
        <div
          v-if="apiKeys && apiKeys.length === 0"
          class="text-center mb-12"
        >
          <p class="text-black30 dark:text-white30 text-md my-12">
            {{ $t('api.createFirstKey') }}
          </p>
        </div>
        <div v-else-if="pending">
          <CommonLoader />
        </div>

        <!-- Keys list -->
        <div
          v-else
          class="flex flex-col space-y-4 mb-10"
        >
          <div
            v-for="key in apiKeys"
            :key="key.id"
            class="flex flex-row justify-between items-center"
          >
            <div>
              <div class="text-base font-semibold">
                {{ key.name }}
              </div>
              <div class="text-sm text-black30 dark:text-white30">
                {{ $t('api.keyRowSubtitle', {
                  id: key.identifier?.slice(0, 3) + '…' + key.identifier?.slice(-3),
                  date: new Date(key.createdAt).toLocaleDateString('en-US'),
                }) }}
              </div>
            </div>
            <CommonBtnGray
              icon="i-hugeicons-trash-02"
              @click="deleteKey(key.id)"
            />
          </div>
        </div>

        <div class="flex flex-row justify-between items-center">
          <ApiNewKey @created="refresh" />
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

interface ApiKeySummary {
  id: string;
  identifier: string;
  name: string;
  createdAt: string;
  disabled: boolean;
  revoked: boolean;
}

const {
  data: apiKeys,
  error,
  pending,
  refresh,
} = useLazyFetch<ApiKeySummary[]>('/api/app/keys', {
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
