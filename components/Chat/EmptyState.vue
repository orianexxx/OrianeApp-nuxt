<template>
  <div class="flex flex-col items-center justify-center h-64 text-center p-8">
    <!-- Search icon -->
    <div
      class="w-16 h-16 mb-4 rounded-full
        flex items-center justify-center"
    >
      <UIcon
        name="i-hugeicons-search-02"
        class="w-8 h-8 text-gray-400"
      />
    </div>

    <!-- Main message -->
    <h3 class="text-lg font-medium mb-2">
      No videos found
    </h3>

    <!-- Helpful text -->
    <p class="opacity-70 max-w-md">
      Try adjusting your search terms or explore different keywords
      to find relevant video content.
    </p>

    <!-- Search suggestions -->
    <div class="mt-4 text-sm opacity-70">
      <p class="mb-2">
        Try searching for:
      </p>
      <div class="flex flex-wrap gap-2 justify-center">
        <span class="px-2 py-1 rounded-full text-xs">
          objects
        </span>
        <span class="px-2 py-1 rounded-full text-xs">
          actions
        </span>
        <span class="px-2 py-1 rounded-full text-xs">
          scenes
        </span>
        <span class="px-2 py-1 rounded-full text-xs">
          people
        </span>
      </div>
    </div>
  </div>
</template>
