<script setup>
import { HugeiconsIcon } from '@hugeicons/vue';

defineProps({
  icon: {
    type: Object,
    required: false,
    default: null,
  },
  label: {
    type: String,
    default: '',
  },
  iconPosition: {
    type: String,
    default: 'left',
  },
  color: {
    type: String,
    default: 'primary',
  },
  variant: {
    type: String,
    default: 'ghost',
  },
});

defineOptions({
  inheritAttrs: false,
});

// eslint-disable-next-line max-len
const baseClasses = 'transition-all duration-300 ease-in-outflex-shrink-0 bg-black10 dark:bg-white10 cursor-pointer backdrop-blur-[20px] rounded-[16px] font-regular text-md hover: focus:outline-none focus-visible:outline-0 hover:bg-black30 dark:hover:bg-white30';

const layoutClasses = {
  left: '',
  right: 'flex-row-reverse',
};
</script>

<template>
  <UButton
    :color="color"
    :variant="variant"
    :class="[baseClasses, layoutClasses[iconPosition]]"
    v-bind="$attrs"
  >
    <template v-if="icon && iconPosition === 'left'">
      <HugeiconsIcon
        :icon="icon"
        :size="20"
        stroke-width="1.5"
        color="currentColor"
      />
    </template>

    <slot>
      <span v-if="label">{{ label }}</span>
    </slot>

    <template v-if="icon && iconPosition === 'right'">
      <HugeiconsIcon
        :icon="icon"
        :size="20"
        stroke-width="1.5"
        color="currentColor"
      />
    </template>
  </UButton>
</template>
