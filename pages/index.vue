<template>
  <UPage>
    <Home />
  </UPage>
</template>

<script setup lang="ts">

definePageMeta({
  middleware: ['auth']
});
</script>
