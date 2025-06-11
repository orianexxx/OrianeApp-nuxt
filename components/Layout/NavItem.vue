<template>
  <NuxtLink
    class="flex backdrop-blur-[20px] items-center justify-start w-fit rounded-[32px]
    gap-2 p-2"
    :class="active ? 'bg-black10 dark:bg-white10' : ''"
    :to="to"
  >
    <component
      :is="iconComponent"
      v-if="iconComponent"
      class="w-5 h-5"
    />
    <UIcon
      v-else-if="icon"
      :name="icon"
      class="h-5 w-5"
    />
    <span class="text-md">{{ label }}</span>
  </NuxtLink>
</template>

<script setup lang="ts">
defineProps({
  icon: {
    type: String,
    default: null,
  },
  iconComponent: {
    type: Object as () => Component,
    default: null,
  },
  label: {
    type: String,
    required: true,
  },
  to: {
    type: String,
    required: true,
  },
  active: {
    type: Boolean,
    default: false,
  },
});
</script>
