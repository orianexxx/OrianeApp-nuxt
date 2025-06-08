<template>
  <div class="flex flex-col items-center justify-center h-screen">
    <LayoutLogo
      class="-mt-10 mb-5"
      size="lg"
    />
    <div class="text-lg text-center mb-4">
      {{ $t('auth.signUp') }}
    </div>
    <UForm
      :state="state"
      :schema="schema"
      class="space-y-3"
      @submit="onSignup"
    >
      <UFormField
        :label="$t('account.firstName')"
        name="firstName"
        required
      >
        <CommonInput
          v-model="state.firstName"
          type="text"
          autocomplete="firstname"
          icon="i-hugeicons-id"
        />
      </UFormField>
      <UFormField
        :label="$t('account.lastName')"
        name="lastName"
        required
      >
        <CommonInput
          v-model="state.lastName"
          type="text"
          autocomplete="lastname"
          icon="i-hugeicons-id"
        />
      </UFormField>
      <UFormField
        :label="$t('account.organization')"
        name="organization"
        required
      >
        <CommonInput
          v-model="state.organization"
          type="text"
          autocomplete="organization"
          icon="i-hugeicons-building-02"
        />
      </UFormField>
      <UFormField
        :label="$t('auth.email')"
        name="email"
        required
      >
        <CommonInput
          v-model="state.email"
          type="email"
          autocomplete="email"
          icon="i-hugeicons-address-book"
        />
      </UFormField>
      <AuthNewPassword
        v-model="state.password"
        @validity-change="isPasswordValid = $event"
      />
      <div class="flex items-center justify-between mt-6">
        <CommonBtnGray
          icon="i-hugeicons-arrow-left-01"
          to="/login"
        />
        <CommonBtnBlack
          type="submit"
          icon="i-hugeicons-rocket"
          :disabled="!validForm"
        >
          {{ $t('auth.signUp') }}
        </CommonBtnBlack>
      </div>
    </UForm>
  </div>
</template>

<script setup lang="ts">
import { z } from 'zod';

const { t } = useI18n();

const state = reactive({
  firstName: '',
  lastName: '',
  organization: '',
  email: '',
  password: '',
});

const schema = z.object({
  firstName: z.string().min(1, t('auth.formReqs.firstNameRequired')),
  lastName: z.string().min(1, t('auth.formReqs.lastNameRequired')),
  organization: z.string().min(1, t('auth.formReqs.organizationRequired')),
  email: z.string().email(t('auth.formReqs.emailRequired')),
  password: z.string().min(8, t('auth.passReqs.atLeast8Chars'))
    .regex(/[a-z]/, t('auth.passReqs.atLeast1Lowercase'))
    .regex(/[A-Z]/, t('auth.passReqs.atLeast1Uppercase'))
    .regex(/\d/, t('auth.passReqs.atLeast1Number'))
    .regex(/[!@#$%^&*]/, t('auth.passReqs.atLeast1SpecialChar')),
});

const isPasswordValid = ref(false);

const onSignup = async (e: SubmitEvent) => {
  e.preventDefault();
  const res = await $fetch('/api/auth/login', {
    method: 'POST',
    body: {
      email: state.email,
      password: state.password,
    },
  });
  console.log(res);
};

const validForm = computed(() => {
  return schema.safeParse(state).success && isPasswordValid.value;
});
</script>
