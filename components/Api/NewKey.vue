<template>
  <UModal
    ref="modalRef"
    :title="step === 1 ? $t('api.createNewKey') : $t('api.createdKey')"
  >
    <CommonBtnGray icon="i-hugeicons-add-01">
      {{ $t('api.createKey') }}
    </CommonBtnGray>
    <template #body>
      <div
        v-if="step === 1"
        class="space-y-2"
      >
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
              date: new Date(expirationDate).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              }),
            }) }}
          </p>
          <p class="text-md text-yellow mt-2">
            {{ $t('api.doNotCreateOnPublic') }}
          </p>
        </UFormField>
      </div>
      <div
        v-else-if="step === 2"
        class="space-y-4"
      >
        <div class="text-lg font-semibold">
          {{ }}
        </div>
        <UInput
          :model-value="createdKey"
          readonly
          class="w-96"
          size="lg"
        />
        <p class="text-sm opacity-70">
          {{ $t('api.keyStoreWarning') }}
        </p>
        <CommonBtnGray
          icon="i-hugeicons-copy-01"
          @click="copyKey"
        >
          {{ $t('api.copyKey') }}
        </CommonBtnGray>
      </div>
    </template>
    <template #footer>
      <div class="w-full flex justify-end">
        <CommonBtnGray
          v-if="step === 1"
          trailing-icon="i-hugeicons-key-01"
          :loading="isLoading"
          :disabled="!payload.name"
          @click="createKey"
        >
          {{ $t('btn.create') }}
        </CommonBtnGray>
        <CommonBtnGray
          v-else-if="step === 2"
          @click="verifyKey"
        >
          {{ $t('api.verifyKey') }}
        </CommonBtnGray>
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
const { auth } = useStore();
const toasts = useToasts();

const step = ref(1);
const modalRef = ref();
const createdKey = ref('');
const createdKeyId = ref('');
const createdKeyIdentifier = ref('');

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

const emit = defineEmits<{
  (e: 'created'): void;
}>();

const createKey = async () => {
  isLoading.value = true;
  try {
    const res = await $fetch('/api/app/keys/create', {
      method: 'POST',
      body: {
        name: payload.name,
        expires_in_days: expiration.value.value,
      },
      headers: {
        Authorization: `Bearer ${auth.token.accessToken}`,
      },
    });
    if (res?.success) {
      createdKey.value = res.data.secret;
      createdKeyId.value = res.data?.id;
      createdKeyIdentifier.value = res.data.identifier;
      step.value = 2;
    }
  } catch (error) {
    console.error(error);
  }
  isLoading.value = false;
};

const verifyKey = async () => {
  isLoading.value = true;
  try {
    const res = await $fetch('/api/app/keys/verify', {
      method: 'POST',
      body: {
        identifier: createdKeyIdentifier.value,
        secret: createdKey.value,
      },
      headers: {
        Authorization: `Bearer ${auth.token.accessToken}`,
      },
    });
    if (res?.success) {
      toasts.api.keyCreated();
      modalRef.value?.close?.();
      emit('created');
    } else {
      toasts.api.keyVerificationFailed();
      if (createdKeyId.value) {
        await $fetch(`/api/app/keys/${createdKeyId.value}`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${auth.token.accessToken}`,
          },
        });
      }
      step.value = 1;
      createdKey.value = '';
      createdKeyId.value = '';
      createdKeyIdentifier.value = '';
    }
  } catch (error) {
    console.error(error);
    if (createdKeyId.value) {
      await $fetch(`/api/app/keys/${createdKeyId.value}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${auth.token.accessToken}`,
        },
      }).catch(() => {});
    }
  }
  isLoading.value = false;
};

const copyKey = async () => {
  try {
    await navigator.clipboard.writeText(createdKey.value);
  } catch (err) {
    console.error('Failed to copy key:', err);
  }
};
</script>
