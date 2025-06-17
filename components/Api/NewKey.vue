<template>
  <UModal
    v-model:open="isOpen"
    :title="step === 1
      ? $t('api.createNewKey')
      : $t('api.createdKey', { name: keyName })"
    :icon="step === 1
      ? 'i-hugeicons-add-01'
      : 'i-hugeicons-checkmark-circle-02'"
    :dismissible="dismissible"
  >
    <CommonBtnGray
      icon="i-hugeicons-add-01"
    >
      {{ $t('api.createKey') }}
    </CommonBtnGray>
    <template #header>
      <div class="flex flex-row items-center justify-between w-full">
        <h2 class="text-md font-semibold">
          <UIcon
            v-if="step === 1"
            name="i-hugeicons-add-01"
            class="mr-1 -mb-0.5"
          />
          <UIcon
            v-else-if="step === 2"
            name="i-hugeicons-checkmark-circle-02"
            class="mr-1 -mb-0.5"
          />
          {{ step === 1
            ? $t('api.createNewKey')
            : $t('api.createdKey', { name: keyName }) }}
        </h2>
      </div>
      <div class="flex flex-row items-center">
        <CommonBtnX
          v-if="dismissible"
          :close="() => isOpen = false"
        />
      </div>
    </template>
    <template #body>
      <div
        v-if="step === 1"
        class="space-y-2"
      >
        <UFormField :label="$t('api.keyName')">
          <CommonInput
            v-model="keyName"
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
            class="text-sm mt-2"
          >
            {{ $t('api.keyExpirationDate', {
              date: formatLongDateTime(expirationDate) }) }}
          </p>
          <p class="text-md text-yellow my-2">
            <UIcon
              name="i-hugeicons-alert-02"
              class="mr-1 -mb-0.5"
            />
            {{ $t('api.doNotCreateOnPublic') }}
          </p>
        </UFormField>
      </div>
      <div
        v-else-if="step === 2"
        class="space-y-4"
      >
        <UFormField
          :label="$t('api.keyId')"
        >
          <div class="flex flex-row items-center justify-between">
            <CommonInput
              :model-value="createdKeyIdentifier"
              class="w-[330px]"
              readonly
            />
            <CommonBtnGray
              icon="i-hugeicons-copy-01"
              @click="copyKeyId"
            >
              {{ $t('api.copyKeyId') }}
            </CommonBtnGray>
          </div>
        </UFormField>
        <UFormField
          :label="$t('api.keySecret')"
        >
          <div class="flex flex-row items-center justify-between">
            <CommonInput
              :model-value="createdKeySecret"
              class="w-[300px]"
              readonly
            />
            <CommonBtnGray
              :icon="isSecretCopied
                ? 'i-hugeicons-checkmark-circle-02' : 'i-hugeicons-copy-01'"
              :class="isSecretCopied
                ? 'bg-green-600 dark:bg-green-600'
                : 'bg-red-600 dark:bg-red-600'"
              @click="copyKeySecret"
            >
              {{ $t('api.copyKeySecret') }}
            </CommonBtnGray>
          </div>
        </UFormField>
        <p class="text-sm text-yellow mb-2">
          {{ $t('api.keyStoreWarning') }}
        </p>
      </div>
    </template>
    <template #footer>
      <div class="w-full flex justify-end">
        <CommonBtnGray
          v-if="step === 1"
          trailing-icon="i-hugeicons-key-01"
          :label="$t('btn.create')"
          :loading="isLoading"
          :disabled="!keyName"
          @click="createKey"
        />
        <CommonBtnGray
          v-else-if="step === 2"
          ref="testKeyBtn"
          :label="$t('api.testKey')"
          :loading="isLoading"
          :disabled="!isSecretCopied"
          :icon="isKeyTested
            ? 'i-hugeicons-checkmark-circle-02' : 'i-hugeicons-test-tube-03'"
          @click="testKey"
        />
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
const emit = defineEmits(['refresh']);

const { auth } = useStore();
const toasts = useToasts();

const step = ref(1);
const isOpen = ref(false);
const keyName = ref('');
const createdKeyId = ref('');
const createdKeyIdentifier = ref('');
const createdKeySecret = ref('');

const dismissible = computed(() => {
  return step.value === 1
    || (step.value === 2 && isSecretCopied.value && isKeyTested.value);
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

const resetValues = () => {
  step.value = 1;
  keyName.value = '';
  expiration.value = expirationOptions[0];
  createdKeyId.value = '';
  createdKeySecret.value = '';
  createdKeyIdentifier.value = '';
  isSecretCopied.value = false;
  isKeyTested.value = false;
};

const isLoading = ref(false);

const createKey = async () => {
  isLoading.value = true;
  try {
    const res = await $fetch<CreateKeyResponse>('/api/app/keys/create', {
      method: 'POST',
      body: {
        name: keyName.value,
        expires_in_days: expiration.value.value,
      },
      headers: {
        Authorization: `Bearer ${auth.token.accessToken}`,
      },
    });
    if (res?.success) {
      createdKeyId.value = res.data?.id;
      createdKeySecret.value = res.data?.secret;
      createdKeyIdentifier.value = res.data?.identifier;
      step.value = 2;
      toasts.api.keyCreated();
      emit('refresh');
    }
  } catch (error) {
    console.error(error);
  }
  isLoading.value = false;
};

const copyKeyId = async () => {
  try {
    await navigator.clipboard.writeText(createdKeyId.value);
    toasts.api.keyIdCopied();
  } catch (err) {
    console.error('Failed to copy key:', err);
  }
};

const isSecretCopied = ref(false);
const copyKeySecret = async () => {
  try {
    await navigator.clipboard.writeText(createdKeySecret.value);
    isSecretCopied.value = true;
    toasts.api.keySecretCopied();
  } catch (err) {
    console.error('Failed to copy key:', err);
  }
};

const isKeyTested = ref(false);
const testKey = async () => {
  isLoading.value = true;
  try {
    const res = await $fetch<TestKeyResponse>('/api/app/keys/test-key', {
      method: 'POST',
      body: {
        identifier: createdKeyIdentifier.value,
        secret: createdKeySecret.value,
      },
      headers: {
        Authorization: `Bearer ${auth.token.accessToken}`,
      },
    });
    if (res?.success) {
      toasts.api.keyVerified();
    } else {
      toasts.api.keyVerificationFailed();
      if (createdKeyId.value) {
        await $fetch(`/api/app/keys/${createdKeyId.value}`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${auth.token.accessToken}`,
          },
        });
        emit('refresh');
      }
    }
  } catch (error) {
    toasts.api.keyVerificationFailed();
    console.error(error);
    if (createdKeyId.value) {
      await $fetch(`/api/app/keys/${createdKeyId.value}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${auth.token.accessToken}`,
        },
      }).catch(() => {});
      emit('refresh');
    }
  }
  resetValues();
  isLoading.value = false;
  isOpen.value = false;
};
</script>
