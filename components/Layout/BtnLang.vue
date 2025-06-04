<template>
  <UPopover class="z-50">
    <CommonBtnIcon
      :icon="selectedLang?.icon"
    />
    <template #content>
      <div class="space-y-2 p-2">
        <div
          v-for="(e, i) in langs"
          :key="e.value"
          class="rounded-full h-6 w-6"
          :class="selectedLang?.value === e.value ? `bg-black dark:bg-white` : ''"
        >
          <UButton
            variant="ghost"
            :icon="e.icon"
            class="text-center !bg-transparent p-0.5"
            @click="selectedLang = langs[i]"
          />
        </div>
      </div>
    </template>
  </UPopover>
</template>

<script setup lang="ts">
const { setLocale } = useI18n();
const { ui } = useStore();
const langs = useLangs();

const selectedLang = ref(
  langs.find((lang: LangOption) => lang.value === ui.lang || 'en') || langs[0],
);

watch(selectedLang, (v) => {
  ui.lang = v.value;
  setLocale(v.value as LangCode);
}, { immediate: true });

onMounted(() => {
  setLocale(ui.lang as LangCode || 'en');
  selectedLang.value = langs.find(
    (lang: LangOption) => lang.value === ui.lang || 'en') || langs[0];
});
</script>
