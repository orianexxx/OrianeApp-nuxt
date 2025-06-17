<template>
  <CommonBtnIcon
    icon="i-hugeicons-reload"
    class="!w-9 !h-9 rounded-full"
    :ui="{
      loading: '!w-9 !h-9 rounded-full p-8',
    }"
    :loading="loading"
    @click="emit('refresh')"
  />
</template>

<script setup lang="ts">
defineProps<{
  loading: boolean;
}>();
const emit = defineEmits(['refresh']);
</script>
