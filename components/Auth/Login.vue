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
      @submit="onLogin"
    >
      <UFormField
        :label="$t('auth.email')"
        name="email"
      >
        <CommonInput
          v-model="state.email"
          type="email"
          autocomplete="email"
        />
      </UFormField>
      <UFormField
        :label="$t('auth.password')"
        name="password"
      >
        <CommonInput
          v-model="state.password"
          type="password"
          autocomplete="current-password"
        />
      </UFormField>
      <div class="flex items-center justify-between pt-2">
        <CommonBtnGray to="/forgot-password">
          {{ $t('auth.forgotPassword') }}
        </CommonBtnGray>
        <CommonBtnBlack
          type="submit"
          :icon="validForm ? 'i-hugeicons-login-03' : ''"
          :disabled="!validForm"
          :loading="isLoading"
        >
          {{ $t('auth.login') }}
        </CommonBtnBlack>
      </div>
    </UForm>
    <!-- Signup
    <div class="flex items-center justify-between w-full mt-16">
      <div class="text-sm text-start">
        {{ $t('auth.noAccount') }}
      </div>
      <CommonBtnGhost
        to="/signup"
        class="hover:bg-black10 dark:hover:bg-white10 rounded-full px-3 py-2
          text-sm"
      >
        {{ $t('auth.signUp') }}
      </CommonBtnGhost>
    </div> -->
  </div>
</template>

<script setup lang="ts">
import { z } from 'zod';

const { t } = useI18n();
const { auth } = useStore();
const { login: loginToast } = useAlerts();

const schema = z.object({
  email: z.string().email(t('auth.invalidEmail')),
  password: z.string().min(8, t('auth.invalidPassword'))
    .regex(/[a-z]/, t('auth.invalidPassword'))
    .regex(/[A-Z]/, t('auth.invalidPassword'))
    .regex(/\d/, t('auth.invalidPassword'))
    .regex(/[!@#$%^&*]/, t('auth.invalidPassword')),
});

const state = reactive({
  email: '',
  password: '',
});

const validForm = computed(() => {
  return schema.safeParse(state).success;
});

const isLoading = ref(false);

const onLogin = async (e: SubmitEvent) => {
  e.preventDefault();
  isLoading.value = true;
  const res = await auth.login(state.email, state.password);
  if (res) {
    loginToast.success();
    navigateTo('/');
  } else {
    loginToast.error();
  }
  setTimeout(() => {
    isLoading.value = false;
  }, 2000);
};
</script>
