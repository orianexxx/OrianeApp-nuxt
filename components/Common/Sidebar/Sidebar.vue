<template>
  <aside
    :class="[
      'flex flex-col justify-between h-screen transition-all duration-300 fixed left-0 top-0 z-40',
      collapsed ? 'w-20' : 'w-64',
      'bg-gray-900 text-white shadow-lg'
    ]"
  >
    <!-- Top: Toggle + Logo/User -->
    <div class="flex flex-col items-center py-4">
      <UButton
        icon="i-heroicons-bars-3"
        color="gray"
        variant="ghost"
        class="mb-4"
        @click="toggleSidebar"
        :aria-label="collapsed ? 'Expand sidebar' : 'Collapse sidebar'"
      />
      <div class="flex items-center justify-center w-full">
        <LayoutLogo v-if="!collapsed" class="h-8 w-auto mx-auto" />
        <UAvatar v-else size="md" icon="i-heroicons-user" class="mx-auto" />
      </div>
    </div>

    <!-- Middle: Navigation -->
    <nav class="flex-1 flex flex-col gap-2 mt-8">
      <SidebarLink
        icon="i-heroicons-magnifying-glass"
        label="New search"
        to="/"
        :collapsed="collapsed"
      />
      <SidebarLink
        icon="i-heroicons-user"
        label="My account"
        to="/account"
        :collapsed="collapsed"
      />
      <SidebarLink
        icon="i-heroicons-code-bracket"
        label="API"
        to="/api"
        :collapsed="collapsed"
      />
    </nav>

    <!-- Bottom: Credits -->
    <div class="flex flex-col items-center mb-6">
      <div
        class="text-xs text-gray-400 bg-gray-800 rounded px-3 py-2 w-11/12 text-center truncate"
        :title="creditsText"
      >
        <UIcon name="i-heroicons-currency-dollar" class="inline-block mr-1" />
        <span v-if="!collapsed">{{ creditsText }}</span>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import LayoutLogo from '@/components/Layout/Logo.vue'
import { UButton, UAvatar, UIcon } from '@nuxt/ui'

// SidebarLink is a local subcomponent for navigation links
const SidebarLink = defineComponent({
  props: {
    icon: String,
    label: String,
    to: String,
    collapsed: Boolean
  },
  setup(props) {
    return () => (
      <NuxtLink
        to={props.to}
        class={[
          'flex items-center gap-3 px-4 py-2 rounded transition-colors',
          'hover:bg-gray-800',
          props.collapsed ? 'justify-center' : 'justify-start'
        ]}
      >
        <UIcon name={props.icon} class="text-lg" />
        {!props.collapsed && <span class="text-sm">{props.label}</span>}
      </NuxtLink>
    )
  }
})

const collapsed = ref(false)

function toggleSidebar() {
  collapsed.value = !collapsed.value
  // Optionally persist state in localStorage
  if (typeof window !== 'undefined') {
    localStorage.setItem('sidebar-collapsed', String(collapsed.value))
  }
}

// Load persisted state
if (typeof window !== 'undefined') {
  const persisted = localStorage.getItem('sidebar-collapsed')
  if (persisted !== null) collapsed.value = persisted === 'true'
}

const creditsText = '9985 credits remaining'
</script> 