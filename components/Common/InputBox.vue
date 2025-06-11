<template>
  <UContainer
    class="shadow-big-up backdrop-blur-[20px] flex flex-col gap-4 bg-white
    dark:bg-onyx75 rounded-4xl h-[117px] p-[16px]"
  >
    <div class="flex flex-1 p-1">
      <input
        type="text"
        placeholder="Paste a video link or describe with text"
        class="flex-1 bg-transparent text-primary placeholder-secondary
        dark:placeholder-secondary outline-none text-md font-normal
        focus:outline-none focus:ring-0
              focus:ring-offset-0 focus:border-none"
      >
    </div>
    <div class="flex justify-end">
      <div
        class="w-[556px]"
      />
      <div class="flex gap-2 items-center">
        <div class="flex gap-2 rounded-md">
          <UIcon
            variant="ghost"
            name="i-hugeicons-coins-02"
            class="h-4 w-4 text-secondary dark:text-secondary"
          />
          <span class="text-sm text-primary dark:text-primary">
            10
          </span>
        </div>

        <CommonBtnHugeicon
          :icon="ArrowUp02Icon"
          to="/credits"
        />
      </div>
    </div>
  </ucontainer>
</template>

<script setup lang="ts">
import { ArrowUp02Icon } from '@hugeicons/core-free-icons';
</script>
