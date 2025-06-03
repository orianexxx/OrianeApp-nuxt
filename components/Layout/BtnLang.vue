<template>
  <UPopover class="z-50">
    <CommonBtnIcon
      :icon="selectedLang?.icon"
    />
    <template #content>
      <div class="px-2 py-1">
        <div
          v-for="(e, i) in langs"
          :key="e.value"
          class="hover:scale-110 rounded-full my-2 bg-opacity-20"
          :class="selectedLang?.value === e.value ? `bg-primary hover:scale-100` : ''"
        >
          <UButton
            variant="ghost"
            :icon="e.icon"
            class="text-center !bg-transparent"
            @click="selectedLang = langs[i]"
          />
        </div>
      </div>
    </template>
  </UPopover>
</template>

<script setup lang="ts">
const { locale } = useI18n();
const { ui } = useStore();
const langs = useLangs();

watch(locale, (v) => {
  console.log(v);
});

const selectedLang = ref(
  langs.find((lang: LangOption) => lang.value === ui.lang) || langs[0],
);

watch(selectedLang, (v) => {
  ui.lang = v.value;
  locale.value = v.value as LangCode;
}, { immediate: true });

onMounted(() => {
  locale.value = ui.lang as LangCode;
  selectedLang.value = langs.find(
    (lang: LangOption) => lang.value === ui.lang) || langs[0];
});
</script>
