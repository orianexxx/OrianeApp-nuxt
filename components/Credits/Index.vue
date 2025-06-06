<template>
  <div>
    <NuxtLayout name="header">
      Credits
    </NuxtLayout>
    <UContainer class="w-[770px] mx-auto mt-8">
      <!-- Top up balance button -->
      <div class="flex justify-center mb-8">
        <NuxtLink
          class="flex items-center space-x-2 home-custom-shadow p-2"
          to="https://wa.me/+33616384490?text=I%20want%20to%20top%20up%20my%20credits%20balance"
          target="_blank"
        >
          <UIcon
            name="i-hugeicons-whatsapp"
            class="h-4 w-4"
          />
          <span class="text-sm">Top up balance</span>
        </NuxtLink>
      </div>

      <!-- Credits balance section with dotted border -->
      <div class="p-6">
        <!-- Credits balance header -->
        <div class="flex flex-row justify-between items-center mb-6 pb-2 border-b-1 border-gray-800">
          <h1 class="text-2xl font-bold text-white">
            Credits balance
          </h1>
          <div class="flex items-center space-x-2">
            <UIcon
              name="i-hugeicons-coins-02"
              class="h-4 w-4 text-gray-400"
            />
            <span class="text-lg font-semibold">9985</span>
          </div>
        </div>

        <!-- Transaction history -->
        <div class="space-y-4">
          <!-- Web App - Text search -->
          <div class="flex justify-between items-start">
            <div class="flex-1">
              <div class="text-white font-medium">
                Web App - Text search
              </div>
              <div class="text-gray-400 text-sm">
                "Person putting lemon on her hair"
              </div>
            </div>
            <div class="text-red-400 font-medium">
              -1550
            </div>
          </div>

          <!-- Web App - Video search -->
          <div class="flex justify-between items-start">
            <div class="flex-1">
              <div class="text-white font-medium">
                Web App - Video search
              </div>
              <div class="text-gray-400 text-sm">
                A suite of dreamy dresses sashayed into the evening at the conclusion to the unveiling of the #DiorFall2...
              </div>
            </div>
            <div class="text-red-400 font-medium">
              -1550
            </div>
          </div>

          <!-- Web App - Image search -->
          <div class="flex justify-between items-start">
            <div class="flex-1">
              <div class="text-white font-medium">
                Web App - Image search
              </div>
              <div class="text-gray-400 text-sm">
                donald-trump.png
              </div>
            </div>
            <div class="text-red-400 font-medium">
              -985
            </div>
          </div>

          <!-- API - Video search 1 -->
          <div class="flex justify-between items-start">
            <div class="flex-1">
              <div class="text-white font-medium">
                API - Video search
              </div>
              <div class="text-gray-400 text-sm">
                When the marketing team is always asking you to do more reels. #socialmediamarketing #reels #algory...
              </div>
            </div>
            <div class="text-red-400 font-medium">
              -1235
            </div>
          </div>

          <!-- API - Video search 2 -->
          <div class="flex justify-between items-start">
            <div class="flex-1">
              <div class="text-white font-medium">
                API - Video search
              </div>
              <div class="text-gray-400 text-sm">
                y-combinator.mp4
              </div>
            </div>
            <div class="text-red-400 font-medium">
              -1785
            </div>
          </div>

          <!-- Account top up -->
          <div class="flex justify-between items-start">
            <div class="flex-1">
              <div class="text-white font-medium">
                Account top up
              </div>
              <div class="text-gray-400 text-sm">
                $500
              </div>
            </div>
            <div class="text-green-400 font-medium">
              + 20,000
            </div>
          </div>
        </div>
      </div>
    </UContainer>
  </div>
</template>

<style scoped>
.home-custom-shadow {
  box-shadow: 0px -276px 77px rgba(0, 0, 0, 0.01),
    0px -177px 71px rgba(0, 0, 0, 0.07),
    0px -99px 60px rgba(0, 0, 0, 0.25),
    0px -44px 44px rgba(0, 0, 0, 0.42),
    0px -11px 24px rgba(0, 0, 0, 0.49);
  background: rgba(56, 56, 56, 0.75);
  backdrop-filter: blur(20px);
  border-radius: 16px;
}
</style>
