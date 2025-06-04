<template>
  <USlideover
    v-model:open="open"
    title="Slideover with footer"
    description="This is useful when you want a form in a Slideover."
    :ui="{ footer: 'justify-end' }"
    :overlay="false"
    side="left"
  >
    <UButton
      label="Open"
      color="neutral"
      variant="subtle"
    />

    <template #body>
      <Placeholder class="h-full" />
    </template>
  </USlideover>
</template>

<script setup lang="ts">
const open = ref(false);
</script>
