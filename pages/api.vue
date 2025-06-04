<template>
  <div>
    <h1>
      <span> {{ $t("API") }}</span>
    </h1>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: ['auth'],
  layout: 'main',
});
</script>
