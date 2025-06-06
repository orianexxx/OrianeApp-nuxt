<template>
  <div class="w-full h-full">
    <NuxtLayout name="header">
      {{ $t("account.title") }}
    </NuxtLayout>
    <div class="w-full h-full flex flex-col items-center justify-center mt-8">
      <div class="grid grid-cols-2 gap-6">
        <UFormField
          :label="$t('account.firstName')"
          class="text-base"
        >
          <CommonInput
            v-model="firstName"
            :placeholder="$t('account.firstName')"
            :label="$t('account.firstName')"
            disabled
          />
        </UFormField>
        <UFormField :label="$t('account.lastName')">
          <CommonInput
            v-model="lastName"
            :placeholder="$t('account.lastName')"
            :label="$t('account.lastName')"
            disabled
          />
        </UFormField>
        <UFormField :label="$t('account.emailAddress')">
          <CommonInput
            :model-value="auth.user?.email"
            :placeholder="$t('account.email')"
            :label="$t('account.email')"
            disabled
          />
        </UFormField>
        <UFormField :label="$t('account.organization')">
          <CommonInput
            v-model="organization"
            :placeholder="$t('account.organization')"
            :label="$t('account.organization')"
            disabled
          />
        </UFormField>
        <div class="flex justify-start space-x-2">
          <CommonBtnGray to="/logout">
            {{ $t("auth.logout") }}
          </CommonBtnGray>
          <CommonBtnGray>
            {{ $t("auth.resetPassword") }}
          </CommonBtnGray>
        </div>
        <div class="flex justify-end">
          <CommonBtnGray icon="i-hugeicons-whatsapp">
            {{ $t("account.whatsappYuri") }}
          </CommonBtnGray>
        </div>
        <div
          class="mt-6 border-b border-neutral-200 dark:border-neutral-800 w-[110%]"
        />
        <div
          class="mt-6 border-b border-neutral-200 dark:border-neutral-800 w-full"
        />
        <div class="flex flex-col gap-2 mt-3">
          <div class="grid grid-cols-2 gap-2">
            <div class="text-base mr-2">
              {{ $t("account.language") }}
            </div>
            <div>
              <LayoutBtnLang side="right" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div class="text-base mr-2">
              {{ $t("account.theme") }}
            </div>
            <div>
              <LayoutBtnTheme side="right" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { auth } = useStore();
const firstName = ref('');
const lastName = ref('');
const organization = ref('');
</script>
