<template>
  <div class="flex flex-col items-center justify-center h-screen">
    <LayoutLogo class="-mt-10 mb-5" />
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
      <UFormField
        :label="$t('auth.password')"
        name="password"
        required
      >
        <CommonInput
          v-model="state.password"
          type="password"
          autocomplete="password"
          icon="i-hugeicons-key-01"
        />
      </UFormField>
      <div class="flex flex-col space-y-2 pt-2">
        <UProgress
          :color="passColor"
          :indicator="passText"
          :model-value="passScore"
          :max="5"
          size="xs"
          class="w-full -mt-2"
        />
        <ul
          class="space-y-1"
          :aria-label="t('auth.passReqs.ariaLabel')"
        >
          <li
            v-for="(req, index) in checkPasswordValidity(state.password)"
            :key="index"
            class="flex items-center gap-0.5"
            :class="req.met ? 'text-success' : 'text-muted'"
          >
            <UIcon
              :name="req.met ? 'i-heroicons-check-circle' : 'i-heroicons-x-circle'"
              class="size-4 shrink-0"
            />
            <span class="text-xs font-light text-black dark:text-white">
              {{ req.text }}
              <span class="sr-only">
                {{ req.met
                  ? t('auth.passReqs.requirementMet')
                  : t('auth.passReqs.requirementNotMet') }}
              </span>
            </span>
          </li>
        </ul>
      </div>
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

const checkPasswordValidity = (str: string) => {
  const requirements = [
    { regex: /.{8,}/, text: t('auth.passReqs.atLeast8Chars') },
    { regex: /\d/, text: t('auth.passReqs.atLeast1Number') },
    { regex: /[a-z]/, text: t('auth.passReqs.atLeast1Lowercase') },
    { regex: /[A-Z]/, text: t('auth.passReqs.atLeast1Uppercase') },
    { regex: /[!@#$%^&*]/, text: t('auth.passReqs.atLeast1SpecialChar') },
  ];
  return requirements.map(req => ({ met: req.regex.test(str), text: req.text }));
};

const validPassword = computed(
  () => checkPasswordValidity(state.password).every(req => req.met));
const passScore = computed(
  () => checkPasswordValidity(state.password).filter(req => req.met).length);

const passColor = computed(() => {
  if (passScore.value === 0) return 'neutral';
  if (passScore.value <= 1) return 'error';
  if (passScore.value <= 2) return 'warning';
  if (passScore.value === 3) return 'warning';
  return 'success';
});

const passText = computed(() => {
  if (passScore.value === 0) return 'Enter a password';
  if (passScore.value <= 2) return 'Weak password';
  if (passScore.value === 3) return 'Medium password';
  return 'Strong password';
});

const validForm = computed(() => {
  return schema.safeParse(state).success && validPassword.value;
});
</script>
