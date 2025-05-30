<template>
  <div class="min-h-screen flex flex-row">
    <UAside v-if="!isLoginPage">
      <CommonSidebarSidebar />
    </UAside>

    <div :class="[isLoginPage ? 'w-full' : 'flex-1 ml-20 md:ml-64 transition-all duration-300', 'flex flex-col min-h-screen']">
      <UMain class="flex-1">
        <UContainer class="h-fit">
          <CommonBgVideoGrid>
            <slot />
          </CommonBgVideoGrid>
        </UContainer>
        <LayoutConfig />
      </UMain>
      <UFooter>
        <LayoutFooter />
      </UFooter>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import CommonSidebarSidebar from '@/components/Common/Sidebar/Sidebar.vue'
import CommonBgVideoGrid from '@/components/Common/BgVideoGrid.vue'
import LayoutConfig from '@/components/Layout/Config.vue'
import LayoutFooter from '@/components/Layout/Footer.vue'
import { UContainer, UMain, UFooter, UAside } from '@nuxt/ui'

const route = useRoute()
const isLoginPage = computed(() => route.path === '/login')
const { ui } = useStore();
</script>