<template>
  <CommonBtnIcon
    :icon="isCopied ? 'i-hugeicons-checkmark-circle-02' : 'i-hugeicons-copy-01'"
    class="rounded-full !w-3 !h-3 p-[3px] transition-all duration-300 ease-in-out"
    :ui="{
      trailingIcon: `!size-3 ${isCopied ? '!text-green-600 dark:!text-green' : ''}`,
      leadingIcon: `!size-3 ${isCopied ? '!text-green-600 dark:!text-green' : ''}`,
    }"
    @click="copy"
  />
</template>

<script setup lang="ts">
const props = defineProps<{
  text: string;
  onCopy?: () => void;
}>();

const isCopied = ref(false);
const copy = () => {
  navigator.clipboard.writeText(props.text);
  isCopied.value = true;
  if (props.onCopy) {
    props.onCopy();
  }
};

watch(isCopied, (newVal) => {
  if (newVal) {
    setTimeout(() => {
      isCopied.value = false;
    }, 5000);
  }
});
</script>
