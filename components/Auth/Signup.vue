<template>
  <div class="flex flex-col items-center justify-center h-screen">
    <LayoutLogo class="-mt-10 mb-5" />
    <UForm
      :state="state"
      :schema="schema"
      class="space-y-4"
      @submit="onSignup"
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
          autocomplete="password"
        />
      </UFormField>
      <UFormField
              :label="$t('auth.newPass')"
              class="mt-2 text-black dark:text-white"
            >
              <div class="flex flex-col space-y-2">
                <div class="flex justify-center items-center align-middle h-full w-full">
                  <UInput
                    v-model="state.password"
                    variant="none"
                    :type="showPassword ? 'text' : 'password'"
                    required
                    autocomplete="current-password"
                    :class="[
                      'shadow-sm rounded-full transition-all duration-500 text-black dark:text-white',
                      validPassword ? 'w-64' : 'w-72',
                      `shadow-primary`
                    ]"
                    icon="i-heroicons-key"
                    :trailing-icon="showPassword ? 'i-heroicons-eye-slash' : 'i-heroicons-eye'"
                    :ui="{ leadingIcon: `text-primary`, trailingIcon: 'text-black dark:text-white' }"
                    :trailing-icon-click="togglePasswordVisibility"
                    @keyup.enter="onSignup"
                  />
                  <transition name="fade-scale">
                    <CommonBtnIcon
                      v-if="validPassword"
                      type="submit"
                      class="ml-2 -mr-2 group p-2 h-8 w-8 from-white transition-all duration-300 ease-in-out rounded-full shadow-sm"
                      :class="`shadow-primary hover:bg-primary hover:text-white border-none`"
                      icon="i-heroicons-rocket-launch-16-solid"
                      size="xs"
                      @click="onSignup"
                    />
                  </transition>
                </div>
                <UProgress
                  :color="color"
                  :indicator="text"
                  :model-value="score"
                  :max="5"
                  size="xs"
                  class="w-full"
                />
                <ul class="space-y-1" aria-label="Password requirements">
                  <li
                    v-for="(req, index) in checkPasswordValidity(state.password)"
                    :key="index"
                    class="flex items-center gap-0.5"
                    :class="req.met ? 'text-success' : 'text-muted'"
                  >
                    <UIcon :name="req.met ? 'i-heroicons-check-circle' : 'i-heroicons-x-circle'" class="size-4 shrink-0" />
                    <span class="text-xs font-light text-black dark:text-white">
                      {{ req.text }}
                      <span class="sr-only">
                        {{ req.met ? ' - Requirement met' : ' - Requirement not met' }}
                      </span>
                    </span>
                  </li>
                </ul>
              </div>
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

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

const state = reactive({
  email: '',
  password: '',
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

const showPassword = ref(false);

const checkPasswordValidity = (str: string) => {
  const requirements = [
    { regex: /.{8,}/, text: 'At least 8 characters' },
    { regex: /\d/, text: 'At least 1 number' },
    { regex: /[a-z]/, text: 'At least 1 lowercase letter' },
    { regex: /[A-Z]/, text: 'At least 1 uppercase letter' },
    { regex: /[!@#$%^&*]/, text: 'At least 1 special character (!@#$%^&*)' }
  ]
  return requirements.map(req => ({ met: req.regex.test(str), text: req.text }))
}

const validPassword = computed(() => checkPasswordValidity(state.password).every(req => req.met));
const score = computed(() => checkPasswordValidity(state.password).filter(req => req.met).length);
const wrongPassword = ref(false);

const color = computed(() => {
  if (score.value === 0) return 'neutral'
  if (score.value <= 1) return 'error'
  if (score.value <= 2) return 'warning'
  if (score.value === 3) return 'warning'
  return 'success'
})

const text = computed(() => {
  if (score.value === 0) return 'Enter a password'
  if (score.value <= 2) return 'Weak password'
  if (score.value === 3) return 'Medium password'
  return 'Strong password'
})

const togglePasswordVisibility = () => {
  showPassword.value = !showPassword.value;
};
</script>
