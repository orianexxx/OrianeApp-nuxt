<template>
  <NuxtLink
    :to="to"
    :class="[
      'flex items-center gap-3 px-4 py-2 rounded transition-colors',
      'hover:bg-gray-800',
      collapsed ? 'justify-center' : 'justify-start'
    ]"
  >
    <UIcon :name="icon" class="text-lg" />
    <span v-if="!collapsed" class="text-sm">{{ label }}</span>
  </NuxtLink>
</template>

<script setup lang="ts">
import { UIcon } from '@nuxt/ui'
import { NuxtLink } from '#components'

defineProps<{
  icon: string
  label: string
  to: string
  collapsed: boolean
}>()
</script> 