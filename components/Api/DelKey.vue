<template>
  <UModal
    :title="$t('api.delKey.title')"
    :open="isOpen"
    @close="isOpen = false"
  >
    <CommonBtnGray
      icon="i-hugeicons-delete-02"
      @click="isOpen = true"
    />
    <template #body>
      <div>
        {{ $t('api.delKey.description', { key: props.name || 'this' }) }}
      </div>
    </template>
    <template #footer>
      <div class="w-full flex justify-end space-x-2">
        <CommonBtnGray
          :label="$t('api.delKey.delete')"
          :loading="isLoading"
          icon="i-hugeicons-delete-02"
          @click="onDelete"
        />
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
const props = defineProps<{
  name: string;
  keyId: string;
}>();

const emit = defineEmits(['refresh']);

const { auth } = useStore();
const toasts = useToasts();

const isOpen = ref(false);

const isLoading = ref(false);
const onDelete = async () => {
  isLoading.value = true;
  try {
    await $fetch(`/api/keys/${props.keyId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${auth.token.accessToken}`,
      },
    });
    toasts.api.keyDeleted();
    emit('refresh');
    isOpen.value = false;
  } catch {
    toasts.api.keyDeletionFailed();
  }
  isLoading.value = false;
};
</script>
