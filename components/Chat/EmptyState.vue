<template>
  <div class="flex flex-col items-center justify-center h-64 text-center p-8">
    <!-- Search icon -->
    <div
      class="w-16 h-16 mb-4 rounded-full
        flex items-center justify-center"
    >
      <UIcon
        name="i-hugeicons-search-02"
        class="w-8 h-8"
      />
    </div>

    <!-- Main message -->
    <h3 class="text-lg font-medium mb-2">
      {{ $t('chat.emptyState.title') }}
    </h3>

    <!-- Helpful text -->
    <p class="opacity-70 max-w-md">
      {{ $t('chat.emptyState.description') }}
    </p>

    <!-- Search suggestions -->
    <div class="mt-4 text-sm opacity-70">
      <p class="mb-2">
        {{ $t('chat.emptyState.suggestions') }}
      </p>
      <div class="flex flex-wrap gap-2 justify-center">
        <span class="px-2 py-1 rounded-full text-xs">
          {{ $t('chat.emptyState.suggestionsItems.0') }}
        </span>
        <span class="px-2 py-1 rounded-full text-xs">
          {{ $t('chat.emptyState.suggestionsItems.1') }}
        </span>
        <span class="px-2 py-1 rounded-full text-xs">
          {{ $t('chat.emptyState.suggestionsItems.2') }}
        </span>
        <span class="px-2 py-1 rounded-full text-xs">
          {{ $t('chat.emptyState.suggestionsItems.3') }}
        </span>
      </div>
      <div class="flex flex-wrap gap-2 justify-center">
        <span class="px-2 py-1 rounded-full text-xs">
          {{ $t('chat.emptyState.suggestionsItems.4') }}
        </span>
        <span class="px-2 py-1 rounded-full text-xs">
          {{ $t('chat.emptyState.suggestionsItems.5') }}
        </span>
        <span class="px-2 py-1 rounded-full text-xs">
          {{ $t('chat.emptyState.suggestionsItems.6') }}
        </span>
        <span class="px-2 py-1 rounded-full text-xs">
          {{ $t('chat.emptyState.suggestionsItems.7') }}
        </span>
      </div>
      <div class="flex flex-wrap gap-2 justify-center">
        <span class="px-2 py-1 rounded-full text-xs">
          {{ $t('chat.emptyState.suggestionsItems.8') }}
        </span>
        <span class="px-2 py-1 rounded-full text-xs">
          {{ $t('chat.emptyState.suggestionsItems.9') }}
        </span>
        <span class="px-2 py-1 rounded-full text-xs">
          {{ $t('chat.emptyState.suggestionsItems.10') }}
        </span>
        <span class="px-2 py-1 rounded-full text-xs">
          {{ $t('chat.emptyState.suggestionsItems.11') }}
        </span>
      </div>
      <div class="flex flex-wrap gap-2 justify-center">
        <span class="px-2 py-1 rounded-full text-xs">
          {{ $t('chat.emptyState.suggestionsItems.12') }}
        </span>
        <span class="px-2 py-1 rounded-full text-xs">
          {{ $t('chat.emptyState.suggestionsItems.13') }}
        </span>
        <span class="px-2 py-1 rounded-full text-xs">
          {{ $t('chat.emptyState.suggestionsItems.14') }}
        </span>
        <span class="px-2 py-1 rounded-full text-xs">
          {{ $t('chat.emptyState.suggestionsItems.15') }}
        </span>
      </div>
    </div>
  </div>
</template>
