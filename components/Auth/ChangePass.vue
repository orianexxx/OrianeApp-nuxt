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
      @submit="onChangePassword"
    >
      <AuthNewPassword
        v-model="state.password"
        progress-class="!w-56"
        @validity-change="isPasswordValid = $event"
      />
      <div class="flex items-center justify-end pt-2">
        <CommonBtnBlack
          type="submit"
          :icon="validForm ? 'i-hugeicons-checkmark-circle-03' : ''"
          :disabled="!validForm"
          :loading="isLoading"
        >
          {{ $t('auth.changePassword') }}
        </CommonBtnBlack>
      </div>
    </UForm>
  </div>
</template>

<script setup lang="ts">
import { z } from 'zod';

const { t } = useI18n();
const { auth } = useStore();
const { login: loginToast } = useAlerts();
const route = useRoute();
const router = useRouter();

onMounted(() => {
  if (!route.query.session || !route.query.email) {
    router.push('/login');
  }
});

const schema = z.object({
  password: z.string().min(8, t('auth.passReqs.atLeast8Chars'))
    .regex(/[a-z]/, t('auth.passReqs.atLeast1Lowercase'))
    .regex(/[A-Z]/, t('auth.passReqs.atLeast1Uppercase'))
    .regex(/\d/, t('auth.passReqs.atLeast1Number'))
    .regex(/[!@#$%^&*]/, t('auth.passReqs.atLeast1SpecialChar')),
});

const state = reactive({
  password: '',
});

const isPasswordValid = ref(false);

const validForm = computed(() => {
  return schema.safeParse(state).success && isPasswordValid.value;
});

const isLoading = ref(false);

const onChangePassword = async (e: SubmitEvent) => {
  e.preventDefault();
  if (!route.query.session || !route.query.email) {
    navigateTo('/login');
    return;
  }

  isLoading.value = true;
  try {
    const res = await auth.changePassword({
      session: route.query.session as string,
      email: route.query.email as string,
      newPassword: state.password,
    });

    if (res) {
      loginToast.success();
      navigateTo('/login');
    } else {
      loginToast.error();
    }
  } catch {
    loginToast.error();
  }
  isLoading.value = false;
};
</script>
