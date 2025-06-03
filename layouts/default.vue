<template>
  <div class="relative min-h-screen">
    <div class="absolute inset-0 z-0 pointer-events-none">
      <CommonBgVideoGrid />
    </div>

  <UDashboardGroup>
    <UDashboardSidebar
      v-if="!isLoginPage"
      v-model:collapsed="sidebarIsCollapsed"
      collapsible
      :class="[{ 'bg-black': !sidebarIsCollapsed, 'bg-transparent border-none shadow-none': sidebarIsCollapsed }]"
    >
      <template #header="{ collapsed, collapse }">
        <div class="flex items-center justify-between w-full px-2 py-3">
          <template v-if="!collapsed">
            <img src="/Oriane.svg" alt="Oriane Logo" class="w-6 h-6" >
          </template>
          <button
      class="p-2 rounded-full hover:bg-gray-800 transition"
      aria-label="Expand/collapse sidebar"
      @click="() => { if (collapse) collapse(!collapsed) }"
    >
      <SidebarLeftIcon class="w-6 h-6 text-white" />
    </button>
        </div>
      </template>

      <template #default="{ collapsed }">
        <UNavigationMenu
          :collapsed="collapsed"
          :items="sidebarItems"
          orientation="vertical"
          class="mt-4"
          :ui="{
            list: 'space-y-4',
            link: 'group relative flex items-center gap-1.5 px-2 py-1 w-full rounded-[16px] font-medium text-base',
            linkLeadingIcon: collapsed ? 'hidden' : 'text-white',
            linkLabel: collapsed ? 'hidden' : 'text-white'
          }"
        />
      </template>

      <template #footer="{ collapsed }">
        <div v-if="!collapsed" class="flex  w-full py-3">
          <SidebarCreditsIcon class="w-6 h-6 mr-2"/>
          <span class="text-md text-white">
            9985 credits remaining
          </span>
        </div>
      </template>
    </UDashboardSidebar>

        <UDashboardPanel>
          <UMain>
            <UPage>
              <UContainer class="h-fit">
                <slot />
              </UContainer>
              <LayoutConfig />
            </UPage>
          </UMain>
          <UFooter>
            <LayoutFooter />
          </UFooter>
        </UDashboardPanel>
  </UDashboardGroup>
</div>
</template>

<script setup lang="ts">
import SidebarLeftIcon from '@/components/Common/Sidebar/SidebarLeftIcon.vue'
import SidebarCreditsIcon from '@/components/Common/Sidebar/SidebarCreditsIcon.vue'
import { useRoute } from 'vue-router'
import CommonBgVideoGrid from '@/components/Common/BgVideoGrid.vue'
import LayoutConfig from '@/components/Layout/Config.vue'
import LayoutFooter from '@/components/Layout/Footer.vue'

const route = useRoute()

const sidebarIsCollapsed = ref(false)
const isLoginPage = computed(() => route.path === '/login')
const sidebarItems = [
  {
    label: 'New search',
    icon: 'i-heroicons-magnifying-glass',
    to: '/',
    exact: true
  },
  {
    label: 'My account',
    icon: 'i-heroicons-user',
    to: '/account'
  },
  {
    label: 'API',
    icon: 'i-heroicons-code-bracket',
    to: '/api'
  }
]
</script>