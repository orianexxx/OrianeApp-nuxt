<template>
  <div
    :class="[
      'fixed left-0 top-0 h-screen transition-all duration-300 ease-in-out z-50',
      collapsed ? 'w-16' : 'w-64',
      'bg-gray-900 text-white shadow-xl border-r border-gray-800'
    ]"
  >
    <div class="flex items-center justify-between p-4 border-b border-gray-800">
      <div v-if="!collapsed" class="flex items-center space-x-3">
        <div class="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
          <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path d="M2 6a2 2 0 012-2h6l2 2h6a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z"/>
          </svg>
        </div>
        <span class="font-semibold text-lg">Videos</span>
      </div>
      <button
        class="p-2 rounded-lg hover:bg-gray-800 transition-colors duration-200"
        :class="collapsed ? 'mx-auto' : ''"
        @click="toggleSidebar"
      >
        <svg 
          class="w-5 h-5 transition-transform duration-200" 
          :class="collapsed ? 'rotate-180' : ''"
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7"/>
        </svg>
      </button>
    </div>

    <nav class="flex-1 py-6">
      <div class="space-y-2 px-3">
        <SidebarLink
          icon="search"
          label="New search"
          to="/"
          :collapsed="collapsed"
          :active="route.path === '/'"
        />
        <SidebarLink
          icon="user"
          label="My account"
          to="/account"
          :collapsed="collapsed"
          :active="route.path === '/account'"
        />
        <SidebarLink
          icon="code"
          label="API"
          to="/api"
          :collapsed="collapsed"
          :active="route.path === '/api'"
        />
      </div>
    </nav>

    <div class="p-4 border-t border-gray-800">
      <div 
        class="bg-gray-800 rounded-lg p-3 text-center"
        :class="collapsed ? 'px-2' : 'px-3'"
      >
        <div class="flex items-center justify-center space-x-2">
          <svg class="w-4 h-4 text-green-400" fill="currentColor" viewBox="0 0 20 20">
            <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z"/>
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clip-rule="evenodd"/>
          </svg>
          <span v-if="!collapsed" class="text-sm text-gray-300">{{ creditsText }}</span>
        </div>
        <div v-if="collapsed" class="text-xs text-gray-400 mt-1">9985</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

const collapsed = ref(false)
const creditsText = '9985 credits remaining'
const route = useRoute()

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