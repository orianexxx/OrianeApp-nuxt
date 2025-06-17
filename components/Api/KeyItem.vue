<template>
  <div class="flex flex-row justify-between items-center">
    <div class="flex flex-col items-start justify-start">
      <div class="text-md ">
        {{ item.name }}
      </div>
      <div class="flex flex-row space-x-2 text-onyx dark:text-nobel">
        <div class="text-sm ">
          {{ $t('api.item.key') }}
          <span class="text-xs">
            {{ truncateWithEllipsis(item.identifier, 3) }}
          </span>
        </div>
        <CommonBtnCopy
          :text="item.identifier"
          class="mt-0.5"
          @copy="toasts.api.keyIdCopied()"
        />
        <div class="text-sm">
          {{ $t('api.item.created_at') }}
          <span class="text-xs">{{ formatDateTime(item.createdAt) }}</span>
        </div>
        <div class="text-sm ">
          {{ $t('api.item.status') }}
          <span
            class="text-xs"
            :class="status.split('.')[0] === 'Active'
              ? 'text-green-600'
              : 'text-red-600'"
          >
            {{ status.split('.')[0] }}.
          </span>
          <span
            class="text-xs"
            :class="status.split('.')[1].includes('Never')
              ? 'text-red'
              : status.includes('Expired')
                ? 'text-red-600'
                : (status.split('.')[1].endsWith('h')
                  || status.split('.')[1].endsWith('m')
                  || status.split('.')[1].endsWith('s')
                  || status.split('.')[1].endsWith('never'))
                  ? 'text-yellow-500' : ''"
          >
            {{ status.split('.')[1] }}.
          </span>
        </div>
      </div>
    </div>
    <div class="pt-1">
      <ApiDelKey
        :name="item.name"
        :key-id="item.identifier"
        @refresh="emit('refresh')"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  item: ApiKeyPublicData;
}>();

const emit = defineEmits(['refresh']);

const toasts = useToasts();

const calculateStatus = (): string => {
  if (!props.item.expiresAt) {
    return 'Active. Never expires.';
  }

  const {
    days,
    hours,
    minutes,
    seconds,
  } = calculateTimeDifference(
    new Date(),
    new Date(props.item.expiresAt),
  );

  if (days > 0) {
    return `Active. Expires in ${days}d`;
  } else if (hours > 0) {
    return `Active. Expires in ${hours}h`;
  } else if (minutes > 0) {
    return `Active. Expires in ${minutes}m`;
  } else if (seconds > 0) {
    return `Active. Expires in ${seconds}s`;
  } else {
    return 'Inactive. Expired';
  }
};

const status = computed(calculateStatus);
</script>
