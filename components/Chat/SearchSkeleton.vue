<template>
  <div
    class="w-full flex flex-wrap gap-4 justify-center animate-pulse"
  >
    <Transition
      v-for="i in skeletonCount"
      :key="i"
      name="skeleton-enter"
      appear
      :style="{ transitionDelay: `${(i - 1) * 100}ms` }"
    >
      <ChatVideoCardSkeleton
        :phone-width="phoneWidth"
        :phone-height="phoneHeight"
      />
    </Transition>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  phoneWidth?: number;
  phoneHeight?: number;
  skeletonCount?: number;
}>(), {
  phoneWidth: 144,
  phoneHeight: 256,
  skeletonCount: 12,
});
</script>

<style scoped>
/* Skeleton entrance animations */
.skeleton-enter-enter-active {
  transition: all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.skeleton-enter-enter-from {
  opacity: 0;
  transform: translateY(20px) scale(0.95);
}

.skeleton-enter-enter-to {
  opacity: 1;
  transform: translateY(0) scale(1);
}
</style>
