<template>
  <div class="flex flex-col items-center justify-center h-screen">
    <LayoutLogo
      class="-mt-10 mb-5"
      size="lg"
    />
    <UForm
      :state="state"
      :schema="schema"
      class="space-y-3"
    >
      <UFormField
        :label="$t('auth.email')"
        name="email"
        required
      >
        <CommonInput
          v-model="state.email"
          type="email"
          autocomplete="email"
        />
      </UFormField>
      <UFormField
        v-if="showPinInput"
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
        v-if="showPinInput"
        v-model="state.newPassword"
        @validity-change="isPasswordValid = $event"
      />
      <div class="flex items-center justify-end pt-2">
        <CommonBtnBlack
          v-if="!showPinInput"
          :icon="validForm ? 'i-hugeicons-checkmark-circle-03' : ''"
          :loading="isLoading"
          @click="onSendCode"
        >
          {{ $t('auth.sendCode') }}
        </CommonBtnBlack>
        <CommonBtnBlack
          v-else
          :icon="validForm ? 'i-hugeicons-checkmark-circle-03' : ''"
          :loading="isLoading"
          @click="onResetPass"
        >
          {{ $t('auth.resetPass') }}
        </CommonBtnBlack>
      </div>
    </UForm>
    <div v-if="step === 2" />
  </div>
</template>

<script setup lang="ts">
import { z } from 'zod';

const { t } = useI18n();
const { auth } = useStore();

const step = ref(1);

const schema = z.object({
  email: z.string().email(t('auth.invalidEmail')),
  code: z.array(z.string()).length(6, t('auth.invalidCode')),
  newPassword: z.string().min(8, t('auth.passReqs.minLength')),
});

const state = reactive({
  email: '',
  code: [],
  newPassword: '',
});

const isPasswordValid = ref(false);

const validForm = computed(() => {
  const isValid = schema.safeParse(state).success;
  return isValid && (!showPinInput.value || isPasswordValid.value);
});

const showPinInput = ref(false);
const isLoading = ref(false);

const onSendCode = async (e: SubmitEvent) => {
  e.preventDefault();
  try {
    isLoading.value = true;
    const res = await auth.forgotPassword({
      email: state.email,
    });
    if (res) {
      showPinInput.value = true;
    }
  } catch (error) {
    console.error(error);
  }
  isLoading.value = false;
};

const onResetPass = async (e: SubmitEvent) => {
  e.preventDefault();
  try {
    isLoading.value = true;
    const res = await auth.resetPassword({
      email: state.email,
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
