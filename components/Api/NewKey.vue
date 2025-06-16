<template>
  <UModal :title="$t('api.createNewKey')">
    <CommonBtnGray icon="i-hugeicons-add-01">
      {{ $t('api.create') }}
    </CommonBtnGray>
    <template #body>
      <div class="space-y-2">
        <CommonInput
          v-model="apiKeyName"
          :placeholder="$t('api.keyName')"
          class="w-96"
        />
      </div>
    </template>
    <template #footer>
      <div class="w-full flex justify-end">
        <CommonBtnGray
          trailing-icon="i-hugeicons-key-01"
          :loading="isLoading"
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
const apiKeyName = ref('');

const isLoading = ref(false);

const createKey = async () => {
  isLoading.value = true;
  try {
    const res = await $fetch('/api/core/keys/create', {
      method: 'POST',
      body: {
        name: apiKeyName.value,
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
