<template>
  <UModal :title="$t('account.resetPass.title')">
    <CommonBtnGray label="Open">
      {{ $t("auth.resetPassword") }}
    </CommonBtnGray>
    <template #body>
      <div v-if="step === 1">
        {{ $t("account.resetPass.description") }}
      </div>
      <div
        v-else-if="step === 2"
        class="flex flex-col space-y-3"
      >
        <UFormField
          :label="$t('auth.emailCode')"
          name="code"
          required
        >
          <UPinInput
            v-model="state.code"
            :length="6"
            :auto-focus="true"
          />
        </UFormField>
        <AuthNewPassword
          v-model="state.newPassword"
          progress-class="!w-80"
          @validity-change="isPasswordValid = $event"
        />
      </div>
    </template>
    <template #footer>
      <div class="w-full flex justify-end space-x-2">
        <CommonBtnGray
          v-if="step === 1"
          :label="$t('btn.confirm')"
          icon="i-hugeicons-exchange-01"
          :loading="isLoading"
          @click="onConfirm"
        />
        <CommonBtnGray
          v-else-if="step === 2"
          :label="$t('account.resetPass.title')"
          icon="i-hugeicons-exchange-01"
          :loading="isLoading"
          @click="onResetPassword"
        />
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
const { auth } = useStore();

const step = ref(1);
const state = reactive({
  code: [],
  newPassword: '',
});
const isPasswordValid = ref(false);

const isLoading = ref(false);

const onConfirm = async () => {
  isLoading.value = true;
  try {
    const res = await auth.forgotPassword({
      email: auth.user.email,
    });
    if (res instanceof Error) {
      throw res;
    }
    if (res.success) {
      step.value++;
    } else {
      throw new Error(res.message);
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes('429')) {
      console.error('Error 429');
      step.value = 2;
    }
  }
  isLoading.value = false;
};

const onResetPassword = async () => {
  isLoading.value = true;
  try {
    const res = await auth.resetPassword({
      email: auth.user.email,
      code: state.code.join(''),
      newPassword: state.newPassword,
    });
    if (res) {
      navigateTo('/login');
    }
  } catch (error) {
    console.error(error);
  }
  isLoading.value = false;
};
</script>
