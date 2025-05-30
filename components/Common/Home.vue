<template>
  <div class="flex min-h-screen">
    <!-- Sidebar -->
    <DashboardSidebar
      v-model:collapsed="collapsed"
      class="h-screen"
      :class="collapsed ? 'w-20' : 'w-64'"
      :items="sidebarItems"
      :logo="logo"
    >
      <template #footer>
        <div class="flex flex-col items-center justify-end h-full pb-4">
          <span class="text-xs text-gray-400">9985 credits remaining</span>
        </div>
      </template>
    </DashboardSidebar>

    <!-- Main Content -->
    <div class="flex-1 relative">
      <CommonBgVideoGrid>
        <div class="absolute inset-0 flex flex-col items-center justify-center z-10">
          <h1 class="text-4xl font-bold text-white mb-6 drop-shadow-lg">Find videos</h1>
          <div class="w-full max-w-2xl">
            <UCard class="bg-black/60 backdrop-blur-md p-6 flex flex-col items-center">
              <UInput
                v-model="search"
                placeholder="Add a video, paste a video link or describe with text"
                class="w-full text-lg"
                icon="i-lucide-search"
                size="lg"
              />
              <div class="flex items-center justify-end w-full mt-2 text-gray-300 text-xs">
                <span class="mr-2">10</span>
                <UIcon name="i-lucide-info" />
              </div>
            </UCard>
          </div>
        </div>
      </CommonBgVideoGrid>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const collapsed = ref(false)
const search = ref('')

const logo = {
  src: '/oriane_favicon.png',
  alt: 'Oriane Logo',
}

const sidebarItems = [
  {
    label: 'New search',
    icon: 'i-lucide-search',
    to: '/',
  },
  {
    label: 'My account',
    icon: 'i-lucide-user',
    to: '/account',
  },
  {
    label: 'API',
    icon: 'i-lucide-code',
    to: '/api',
  },
]
</script>

<style scoped>
.flex {
  display: flex;
}
</style> 