<template>
  <UContainer class="px-4 pt-14 justify-center">
    <NuxtLayout name="header">
      {{ $t("account.title") }}
    </NuxtLayout>
    <div class="grid grid-cols-2 gap-6 px-6">
      <UFormField :label="$t('account.firstName')">
        <CommonInput
          v-model="auth.user.firstName"
          :placeholder="$t('account.firstName')"
          :label="$t('account.firstName')"
          disabled
        />
      </UFormField>
      <UFormField :label="$t('account.lastName')">
        <CommonInput
          v-model="auth.user.lastName"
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
          v-model="auth.user.organization"
          :placeholder="$t('account.organization')"
          :label="$t('account.organization')"
          disabled
        />
      </UFormField>
      <div class="flex justify-start space-x-2">
        <UModal :title="$t('auth.logout')">
          <CommonBtnGray label="Open">
            {{ $t("auth.logout") }}
          </CommonBtnGray>
          <template #footer>
            <div class="w-full flex justify-end space-x-2">
              <CommonBtnGray
                :label="$t('btn.confirm')"
                trailing-icon="i-hugeicons-logout-01"
                to="/logout"
              />
            </div>
          </template>
        </UModal>
        <AccountResetPass />
      </div>
      <div class="flex justify-end">
        <CommonBtnGray
          icon="i-hugeicons-whatsapp"
          @click="goToWhatsapp(`Hey Yuri, I'm ${
            auth.user.firstName
              ? `${auth.user.firstName} ${auth.user.lastName}`
              : auth.user.email} from the Oriane App.`)"
        >
          {{ $t("account.whatsappYuri") }}
        </CommonBtnGray>
      </div>
    </div>
    <div class="w-full flex items-center justify-start gap-2 mt-4 pl-8">
      <USwitch
        v-model="auth.rememberMe"
        color="neutral"
      />
      <div class="text-md flex items-center ml-1 pt-1">
        {{ $t("account.rememberSession") }}
      </div>
      <span class="text-sm opacity-60 pt-[4px]">
        {{ auth.rememberMe
          ? $t("account.rememberSessionDescription")
          : $t("account.forgetSessionDescription") }}
      </span>
    </div>

    <div class="px-7 my-4 w-full">
      <div class="border-b border-black10 dark:border-white10 w-full" />
    </div>

    <div class="flex flex-wrap justify-between w-full">
      <div class="flex flex-col w-1/2 pl-8 space-y-2 mt-2">
        <div class="grid grid-cols-2 gap-2">
          <div class="text-base mr-2 flex items-center">
            {{ $t("account.language") }}
          </div>
          <div>
            <LayoutBtnLang side="right" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div class="text-base mr-2 flex items-center">
            {{ $t("account.theme") }}
          </div>
          <div>
            <LayoutBtnTheme side="right" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div class="text-base mr-2 flex items-center">
            {{ $t("account.videoGrid") }}
          </div>
          <div>
            <LayoutBtnGrid side="right" />
          </div>
        </div>
      </div>

      <div class="flex flex-col w-1/2 space-y-2 mt-3">
        <div class="text-base mr-2 flex items-center">
          {{ $t("account.shortcuts.title") }}
        </div>

        <div class="grid grid-cols-3 gap-2">
          <div class="text-sm mr-2 flex items-center opacity-60">
            {{ $t("account.shortcuts.menu") }}
          </div>
          <div class="!w-32">
            <UKbd>
              Ctrl
            </UKbd> + <UKbd>
              Space
            </UKbd>
          </div>
        </div>
        <div class="grid grid-cols-3 gap-2">
          <div class="text-sm mr-2 flex items-center opacity-60">
            {{ $t("account.shortcuts.newSearch") }}
          </div>
          <div class="!w-32">
            <UKbd>
              Ctrl
            </UKbd> + <UKbd>
              Shift
            </UKbd> + <UKbd>
              S
            </UKbd>
          </div>
        </div>
        <div class="grid grid-cols-3 gap-2">
          <div class="text-sm mr-2 flex items-center opacity-60">
            {{ $t("account.shortcuts.light") }}
          </div>
          <div class="!w-32">
            <UKbd>
              Ctrl
            </UKbd> + <UKbd>
              L
            </UKbd>
          </div>
        </div>
      </div>
    </div>
  </UContainer>
</template>

<script setup lang="ts">
const { auth } = useStore();
</script>
