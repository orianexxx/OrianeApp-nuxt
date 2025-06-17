<template>
  <div class="flex flex-row justify-between items-center">
    <div class="flex flex-col items-start justify-start">
      <div class="text-md ">
        {{ item.name }}
      </div>
      <div class="flex flex-row flex-wrap space-x-2 text-onyx dark:text-nobel">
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
          {{ $t('api.item.createdAt') }}
          <span class="text-xs">{{ formatDateTime(item.createdAt) }}</span>
        </div>
        <UTooltip>
          <div class="text-sm ">
            {{ $t('api.item.status') }}
            <span
              class="text-xs"
              :class="status.startsWith(t('api.item.active'))
                ? 'text-green-600'
                : 'text-red-600'"
            >
              {{ status.split('.')[0] }}.
            </span>
            <span
              class="text-xs"
              :class="status.split('.')[1].includes(t('api.item.neverExpires'))
                ? 'text-red'
                : status.includes(t('api.item.expired'))
                  ? 'text-red-600'
                  : (status.split('.')[1].endsWith('h')
                    || status.split('.')[1].endsWith('m')
                    || status.split('.')[1].endsWith('s'))
                    ? 'text-yellow-500' : ''"
            >
              {{ status.split('.')[1] }}.
            </span>
          </div>
          <template #content>
            <div class="text-sm">
              {{ $t('api.item.lastUsedAt') }}
              <span class="text-xs">
                {{ item.lastUsed ? formatDateTime(item.lastUsed) : '' }}
              </span>
            </div>
          </template>
        </UTooltip>
      </div>
    </div>
    <div class="pt-1">
      <ApiDelKey
        :name="item.name"
        :key-id="item.id"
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

const { t } = useI18n();
const toasts = useToasts();

const calculateStatus = (): string => {
  if (!props.item.expiresAt) {
    return `${t('api.item.active')}. ${t('api.item.neverExpires')}.`;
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
    return `${t('api.item.active')}. ${t('api.item.expiresIn.days', { days })}`;
  } else if (hours > 0) {
    return `${t('api.item.active')}. ${t('api.item.expiresIn.hours', { hours })}`;
  } else if (minutes > 0) {
    return `${t('api.item.active')}. ${t('api.item.expiresIn.minutes', { minutes })}`;
  } else if (seconds > 0) {
    return `${t('api.item.active')}. ${t('api.item.expiresIn.seconds', { seconds })}`;
  } else {
    return `${t('api.item.inactive')}. ${t('api.item.expired')}`;
  }
};

const status = computed(calculateStatus);
</script>
