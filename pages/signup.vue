<template>
  <div>
    <AuthSignup />
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: ['auth'],
});
</script>
