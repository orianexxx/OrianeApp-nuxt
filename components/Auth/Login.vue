<template>
  <div class="flex flex-col items-center justify-center h-screen">
    <LayoutLogo class="-mt-10 mb-5" />
    <UForm
      :state="state"
      :schema="schema"
      class="space-y-4"
      @submit="onLogin"
    >
      <UFormField
        label="Email"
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
        label="Password"
        name="password"
        required
      >
        <CommonInput
          v-model="state.password"
          type="password"
          autocomplete="current-password"
        />
      </UFormField>
      <div class="flex items-center justify-between">
        <CommonBtnGray>
          {{ $t('auth.forgotPassword') }}
        </CommonBtnGray>
        <CommonBtnBlack
          type="submit"
        >
          {{ $t('auth.login') }}
        </CommonBtnBlack>
      </div>
    </UForm>
  </div>
</template>

<script setup lang="ts">
import { z } from 'zod';

const { auth } = useStore();
const { login: loginToast } = useAlerts();

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

const state = ref({
  email: '',
  password: '',
});

const onLogin = async (e: SubmitEvent) => {
  e.preventDefault();
  const res = await auth.login(state.value.email, state.value.password);
  if (res) {
    loginToast.success();
    navigateTo('/');
  } else {
    loginToast.error();
  }
};
</script>
