<template>
  <AuthLogin />
</template>

<script setup lang="ts">
definePageMeta({
  middleware: ['auth'],
  layout: 'default',
});
</script>
