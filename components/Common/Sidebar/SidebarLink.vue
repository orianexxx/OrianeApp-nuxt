<template>
  <NuxtLink
    :to="to"
    :class="[
      'flex items-center py-3 px-2 rounded transition-colors duration-200',
      'hover:bg-gray-800',
      collapsed ? 'justify-center' : 'justify-start space-x-3'
    ]"
  >
    <div class="flex items-center justify-center w-5 h-5">
      <!-- Search icon -->
      <svg 
        v-if="icon === 'search'"
        class="w-5 h-5" 
        fill="currentColor" 
        viewBox="0 0 24 24"
      >
        <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
      </svg>
      
      <!-- User icon -->
      <svg 
        v-else-if="icon === 'user'"
        class="w-5 h-5" 
        fill="currentColor" 
        viewBox="0 0 24 24"
      >
        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
      </svg>
      
      <!-- Code/API icon -->
      <svg 
        v-else-if="icon === 'code'"
        class="w-5 h-5" 
        fill="currentColor" 
        viewBox="0 0 24 24"
      >
        <path d="M9.4 16.6L4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0L19.2 12l-4.6-4.6L16 6l6 6-6 6-1.4-1.4z"/>
      </svg>
    </div>
    
    <span 
      v-if="!collapsed" 
      class="text-sm text-white"
    >
      {{ label }}
    </span>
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