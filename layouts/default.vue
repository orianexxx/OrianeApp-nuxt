<template>
  <div class="min-h-screen" :class="`bg-${ui.background} dark:!bg-${ui.background}`">
    <!-- <LayoutHeader /> -->
    <UContainer class="h-fit">
      <CommonBgVideoGrid>
        <slot />
      </CommonBgVideoGrid>
    </UContainer>
    <LayoutConfig />
    <LayoutFooter />
  </div>
</template>

<script setup lang="ts">

const { ui } = useStore();

</script>