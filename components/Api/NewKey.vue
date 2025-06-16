<template>
  <UModal :title="$t('api.createNewKey')">
    <CommonBtnGray icon="i-hugeicons-add-01">
      {{ $t('api.create') }}
    </CommonBtnGray>
    <template #body>
      <div class="space-y-2">
        <UFormField :label="$t('api.keyName')">
          <CommonInput
            v-model="payload.name"
            :placeholder="$t('api.keyNamePlaceholder')"
            class="w-96"
          />
        </UFormField>
        <UFormField :label="$t('api.keyExpiration')">
          <USelectMenu
            v-model="expiration"
            :items="expirationOptions"
            class="w-96"
            :search-input="false"
          />
          <p
            v-if="expiration.value === 0"
            class="text-sm text-red mt-2"
          >
            {{ $t('api.keyExpirationNeverWarning') }}
          </p>
          <p
            v-else
            class="text-sm text-yellow mt-2"
          >
            {{ $t('api.keyExpirationDate', {
              date: new Date(expirationDate).toLocaleDateString(),
            }) }}
          </p>
        </UFormField>
      </div>
    </template>
    <template #footer>
      <div class="w-full flex justify-end">
        <CommonBtnGray
          trailing-icon="i-hugeicons-key-01"
          :loading="isLoading"
          :disabled="!payload.name"
          @click="createKey"
        >
          {{ $t('btn.create') }}
        </CommonBtnGray>
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
const { auth } = useStore();

// const step = ref(1);
const payload = reactive({
  name: '',
});

const expirationOptions = [
  { label: '1 day', value: 1 },
  { label: '1 week', value: 7 },
  { label: '1 month', value: 30 },
  { label: '1 year', value: 365 },
  { label: 'Never', value: 0 },
];
const expiration = ref(expirationOptions[0]);
const expirationDate = computed<string>(() => {
  if (expiration.value.value === 0) {
    return '';
  }
  return new Date(
    Date.now() + expiration.value.value * 24 * 60 * 60 * 1000,
  ).toISOString();
});

const isLoading = ref(false);

const createKey = async () => {
  isLoading.value = true;
  try {
    const res = await $fetch('/api/core/keys/create', {
      method: 'POST',
      body: {
        name: payload.name,
        expires_at: expirationDate.value,
      },
      headers: {
        Authorization: `Bearer ${auth.token.accessToken}`,
      },
    });
    console.log({ res });
  } catch (error) {
    console.error(error);
  }
  isLoading.value = false;
};
</script>
