<template>
  <NuxtLink
    :to="to"
    :class="[
      'flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 group relative',
      'hover:bg-gray-800',
      active ? 'bg-blue-600 text-white' : 'text-gray-300 hover:text-white',
      collapsed ? 'justify-center' : 'justify-start'
    ]"
  >
    <div class="flex items-center justify-center w-5 h-5">
      <svg 
        class="w-5 h-5" 
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24"
      >
        <path 
          v-if="icon === 'search'"
          stroke-linecap="round" 
          stroke-linejoin="round" 
          stroke-width="2" 
          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
        />
        <path 
          v-else-if="icon === 'user'"
          stroke-linecap="round" 
          stroke-linejoin="round" 
          stroke-width="2" 
          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
        />
        <path 
          v-else-if="icon === 'code'"
          stroke-linecap="round" 
          stroke-linejoin="round" 
          stroke-width="2" 
          d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
        />
      </svg>
    </div>
    
    <span 
      v-if="!collapsed" 
      class="text-sm font-medium transition-opacity duration-200"
    >
      {{ label }}
    </span>

    <!-- Tooltip for collapsed state -->
    <div 
      v-if="collapsed"
      class="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white text-sm rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50"
    >
      {{ label }}
    </div>
  </NuxtLink>
</template>

<script setup lang="ts">
defineProps<{
  icon: string
  label: string
  to: string
  collapsed: boolean
  active?: boolean
}>()
</script>