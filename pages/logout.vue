<template>
  <AuthLogout />
</template>

<script setup lang="ts">
definePageMeta({
  middleware: ['auth'],
  layout: false,
  layoutTransition: true,
});
</script>
