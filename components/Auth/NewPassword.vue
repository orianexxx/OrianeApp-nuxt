<template>
  <div>
    <UFormField
      :label="$t('auth.newPassword')"
      name="password"
      required
    >
      <CommonInput
        v-model="password"
        type="password"
        autocomplete="password"
        icon="i-hugeicons-key-01"
        :class="inputClass"
      />
    </UFormField>
    <div class="flex flex-col space-y-2 pt-2">
      <UProgress
        :color="passColor"
        :indicator="passText"
        :model-value="passScore"
        :max="5"
        size="xs"
        class="w-full mt-2"
        :class="progressClass"
      />
      <ul
        class="space-y-1"
        :aria-label="t('auth.passReqs.ariaLabel')"
      >
        <li
          v-for="(req, index) in checkPasswordValidity(password)"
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
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  modelValue: string;
  inputClass?: string;
  progressClass?: string;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: string];
  'validity-change': [isValid: boolean];
}>();

const { t } = useI18n();

const password = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value),
});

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
  () => checkPasswordValidity(password.value).every(req => req.met));
const passScore = computed(
  () => checkPasswordValidity(password.value).filter(req => req.met).length);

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

// Emit validity changes
watch(validPassword, (isValid) => {
  emit('validity-change', isValid);
});
</script>
