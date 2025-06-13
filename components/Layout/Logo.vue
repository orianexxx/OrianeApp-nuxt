<template>
  <div class="flex items-center justify-center">
    <a
      :href="logoUrl"
      target="_blank"
    >
      <NuxtImg
        :src="ui.isDark ? '/oriane-white.svg' : '/oriane-black.svg'"
        alt="Oriane logo"
        :class="[
          size === 'xs'
            ? 'w-4 h-4'
            : size === 'sm'
              ? 'w-5 h-5'
              : size === 'md'
                ? 'w-6 h-6'
                : size === 'lg'
                  ? 'w-8 h-8'
                  : size === 'xl'
                    ? 'w-10 h-10'
                    : 'w-12 h-12',
        ]"
      />
    </a>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}>();
const { public: { logoUrl } } = useRuntimeConfig();
const { ui } = useStore();
</script>
