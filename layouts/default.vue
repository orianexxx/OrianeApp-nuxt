<template>
  <CommonBgVideoGrid>
    <div class="min-h-screen flex" :class="`bg-${ui.background} dark:!bg-${ui.background}`">
      <template v-if="route.name !== 'login'">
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
      </template>

      <div class="flex-1 flex flex-col min-h-screen">
        <LayoutHeader />
        <main class="flex-1">
          <UContainer class="h-fit">
            <slot />
          </UContainer>
          <LayoutConfig />
        </main>
        <LayoutFooter />
      </div>
    </div>
  </CommonBgVideoGrid>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute } from 'vue-router'

const { ui } = useStore();
const route = useRoute();

const collapsed = ref(false)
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