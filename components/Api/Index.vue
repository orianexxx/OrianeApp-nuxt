<template>
  <div>
    <NuxtLayout name="header">
      API
    </NuxtLayout>
    <UContainer class="w-[770px] mx-auto mt-8">
      <div class="p-6">
        <div
          class="flex flex-row justify-between items-center mb-6 pb-2 border-b-1
          border-gray-800"
        >
          <h1 class="text-2xl font-bold text-white">
            API Keys
          </h1>
          <div class="flex items-center space-x-2">
            <NuxtLink
              class="flex items-center space-x-2 home-custom-shadow p-2"
              to="/"
              target="_blank"
            >
              <UIcon
                name="i-hugeicons-link-square-01"
                class="h-4 w-4"
              />
              <span class="text-sm">API Documentation</span>
            </NuxtLink>
          </div>
        </div>

        <div class="text-center mb-12">
          <p class="text-gray-400 text-lg">
            Create your first key
          </p>
        </div>

        <div class="flex flex-row justify-between items-center">
          <NuxtLink
            class="flex items-center space-x-2 bg-gray-800 hover:bg-gray-700 px-4 py-2
              rounded-lg border border-gray-600 transition-colors"
            to="/api/keys/create"
          >
            <UIcon
              name="i-hugeicons-add-01"
              class="h-4 w-4"
            />
            <span class="text-sm">Create new key</span>
          </NuxtLink>

          <UButton
            :to="`https://wa.me/+33616384490?text=${
              encodeURIComponent('I want to top up my credits balance')
            }`"
            target="_blank"
            class="flex items-center space-x-2 bg-gray-800 hover:bg-gray-700 px-4 py-2
            rounded-lg border border-gray-600 transition-colors"
          >
            <UIcon
              name="i-hugeicons-whatsapp"
              class="h-4 w-4"
            />
            <span class="text-sm">Whatsapp Yuri (co-founder)</span>
          </UButton>
        </div>
      </div>
    </UContainer>
  </div>
</template>
