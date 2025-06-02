<template>
  <div
    :class="[
      'fixed left-0 top-0 h-screen transition-all duration-300 ease-in-out z-50',
      collapsed ? 'w-16' : 'w-64',
      'bg-black text-white'
    ]"
  >
    <!-- Header with toggle buttons -->
    <div class="flex items-center justify-between p-4">
      <div class="flex items-center space-x-3">
        <!-- Toggle button -->
        <button
          class="p-2 hover:bg-gray-800 rounded transition-colors duration-200"
          @click="toggleSidebar"
        >
          <img src="/Oriane.svg" alt="Oriane Logo" class="w-5 h-5">
        </button>
        
        <!-- Copy/Duplicate button -->
        <button class="p-2 hover:bg-gray-800 text-white rounded transition-colors duration-200">
          <img src="/sidebar.png" alt="Sidebar Icon" class="w-5 h-5 text-white">
        </button>
      </div>
    </div>

    <!-- Navigation -->
    <nav class="px-4 space-y-1">
      <CommonSidebarSidebarLink
        icon="search"
        label="New search"
        to="/"
        :collapsed="collapsed"
        :active="route.path === '/'"
      />
      <CommonSidebarSidebarLink
        icon="user"
        label="My account"
        to="/account"
        :collapsed="collapsed"
        :active="route.path === '/account'"
      />
      <CommonSidebarSidebarLink
        icon="code"
        label="API"
        to="/api"
        :collapsed="collapsed"
        :active="route.path === '/api'"
      />
    </nav>

    <!-- Footer with credits -->
    <div class="absolute bottom-0 left-0 right-0 p-4">
      <div class="flex items-center space-x-2">
        <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10"/>
          <text x="12" y="16" text-anchor="middle" class="text-xs" fill="black">$</text>
        </svg>
        <span v-if="!collapsed" class="text-sm text-white">{{ creditsText }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import CommonSidebarSidebarLink from '@/components/Common/Sidebar/SidebarLink.vue'

const route = useRoute()
const collapsed = ref(false)
const creditsText = '9985 credits remaining'


function toggleSidebar() {
  collapsed.value = !collapsed.value
  if (typeof window !== 'undefined') {
    localStorage.setItem('sidebar-collapsed', String(collapsed.value))
  }
}

onMounted(() => {
  if (typeof window !== 'undefined') {
    const persisted = localStorage.getItem('sidebar-collapsed')
    if (persisted !== null) {
      collapsed.value = persisted === 'true'
    }
  }
})
</script>