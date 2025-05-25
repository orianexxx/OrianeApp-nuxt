<template>
  <UPopover mode="hover" class="z-50">
    <CommonBtnIcon icon="i-heroicons-paint-brush-solid" />
    <template #content>
      <UCard class="bg-neutral-100 dark:bg-neutral-900 -m-1">
        <template #header>
          <div class="mb-3 -mt-2">
            <UButton
              v-for="color in primaryColors.slice(0, 5)"
              :key="color.name"
              :class="[
                'rounded-full scale-110 hover:scale-125 border-2 mx-2',
                color.bgClass,
                color.darkBgClass,
                color.hoverBgClass,
                color.darkHoverBgClass,
                appConfig.ui.colors.primary === color.name ? selectedStyle : 'border-transparent',
              ]"
              @click="() => { appConfig.ui.colors.primary = color.name; }"
            />
          </div>
          <div class="mb-3">
            <UButton
              v-for="color in primaryColors.slice(5, 10)"
              :key="color.name"
              :class="[
                'rounded-full scale-110 hover:scale-125 border-2 mx-2',
                color.bgClass,
                color.darkBgClass,
                color.hoverBgClass,
                color.darkHoverBgClass,
                appConfig.ui.colors.primary === color.name ? selectedStyle : 'border-transparent',
              ]"
              @click="() => { appConfig.ui.colors.primary = color.name; }"
            />
          </div>
          <div class="mb-3">
            <UButton
              v-for="color in primaryColors.slice(10, 15)"
              :key="color.name"
              :class="[
                'rounded-full scale-110 hover:scale-125 border-2 mx-2',
                color.bgClass,
                color.darkBgClass,
                color.hoverBgClass,
                color.darkHoverBgClass,
                appConfig.ui.colors.primary === color.name ? selectedStyle : 'border-transparent',
              ]"
              @click="() => { appConfig.ui.colors.primary = color.name; }"
            />
          </div>
          <div>
            <UButton
              v-for="color in primaryColors.slice(15)"
              :key="color.name"
              :class="[
                'rounded-full scale-110 hover:scale-125 border-2 mx-2',
                color.bgClass,
                appConfig.ui.colors.primary === color.name ? selectedStyle : 'border-transparent',
              ]"
              @click="() => { appConfig.ui.colors.primary = color.name; }"
            />
          </div>
        </template>
        <div class="-mt-2">
          <UButton
            v-for="color in neutralColors"
            :key="color.name"
            :class="[
              'rounded-full scale-110 hover:scale-125 border-2 mx-2',
              color.bgClass,
              color.darkBgClass,
              color.hoverBgClass,
              color.darkHoverBgClass,
              appConfig.ui.colors.neutral === color.name ? selectedStyle : 'border-transparent',
            ]"
            @click="() => { appConfig.ui.colors.neutral = color.name; } "
          />
        </div>

        <template #footer>
          <div class="flex justify-between items-center p-2">
            <span class="text-sm text-neutral-700 dark:text-neutral-300">
              <span class="text-red-500">R</span>
              <span class="text-green-500">G</span>
              <span class="text-blue-500">B</span>
              <span class="pl-8">
                {{ ui.trunOnRGB ? 'ON' : 'OFF' }}
              </span>
            </span>
            <USwitch v-model="ui.trunOnRGB" />
          </div>
          <div class="flex justify-between items-center p-2">
            <span class="text-sm text-neutral-700 dark:text-neutral-300 mr-2">
              {{ $t('flashlight') }}
              <span class="pl-[9px]">{{ ui.flashlight ? 'ON' : 'OFF' }}</span>
            </span>
            <USwitch v-model="ui.flashlight" class="" />
          </div>
        </template>
      </UCard>
    </template>
  </UPopover>
</template>

<script setup lang="ts">

const { ui } = useStore();

const appConfig = useAppConfig();

// Set initial theme colors from store (or defaults)

if (appConfig.ui && appConfig.ui.colors) {
  appConfig.ui.colors.primary = ui.primary || 'green'; // Nuxt UI default primary is green
  appConfig.ui.colors.neutral = ui.neutral || 'slate'; // Nuxt UI default neutral is slate
}

// Watch for changes in appConfig's primary color and update the store
watch(() => appConfig.ui.colors.primary, (newPrimaryValue) => {
  if (newPrimaryValue) {
    ui.primary = newPrimaryValue;
  }
});

// Watch for changes in appConfig's neutral color and update the store (optional, if you want to persist neutral)
watch(() => appConfig.ui.colors.neutral, (newNeutralValue) => {
  if (newNeutralValue) {
    ui.neutral = newNeutralValue;
  }
});


const selectedStyle = 'border-neutral-900 dark:border-neutral-100 scale-125';

const primaryColorDefs = [
  { name: 'orange', bg: 'bg-orange-500', darkBg: 'dark:bg-orange-400', hoverBg: 'hover:bg-orange-600', darkHoverBg: 'dark:hover:bg-orange-500' },
  { name: 'red', bg: 'bg-red-500', darkBg: 'dark:bg-red-400', hoverBg: 'hover:bg-red-600', darkHoverBg: 'dark:hover:bg-red-500' },
  { name: 'rose', bg: 'bg-rose-500', darkBg: 'dark:bg-rose-400', hoverBg: 'hover:bg-rose-600', darkHoverBg: 'dark:hover:bg-rose-500' },
  { name: 'pink', bg: 'bg-pink-500', darkBg: 'dark:bg-pink-400', hoverBg: 'hover:bg-pink-600', darkHoverBg: 'dark:hover:bg-pink-500' },
  { name: 'fuchsia', bg: 'bg-fuchsia-500', darkBg: 'dark:bg-fuchsia-400', hoverBg: 'hover:bg-fuchsia-600', darkHoverBg: 'dark:hover:bg-fuchsia-500' },
  { name: 'purple', bg: 'bg-purple-500', darkBg: 'dark:bg-purple-400', hoverBg: 'hover:bg-purple-600', darkHoverBg: 'dark:hover:bg-purple-500' },
  { name: 'violet', bg: 'bg-violet-500', darkBg: 'dark:bg-violet-400', hoverBg: 'hover:bg-violet-600', darkHoverBg: 'dark:hover:bg-violet-500' },
  { name: 'indigo', bg: 'bg-indigo-500', darkBg: 'dark:bg-indigo-400', hoverBg: 'hover:bg-indigo-600', darkHoverBg: 'dark:hover:bg-indigo-500' },
  { name: 'sky', bg: 'bg-sky-500', darkBg: 'dark:bg-sky-400', hoverBg: 'hover:bg-sky-600', darkHoverBg: 'dark:hover:bg-sky-500' },
  { name: 'cyan', bg: 'bg-cyan-500', darkBg: 'dark:bg-cyan-400', hoverBg: 'hover:bg-cyan-600', darkHoverBg: 'dark:hover:bg-cyan-500' },
  { name: 'teal', bg: 'bg-teal-500', darkBg: 'dark:bg-teal-400', hoverBg: 'hover:bg-teal-600', darkHoverBg: 'dark:hover:bg-teal-500' },
  { name: 'emerald', bg: 'bg-emerald-500', darkBg: 'dark:bg-emerald-400', hoverBg: 'hover:bg-emerald-600', darkHoverBg: 'dark:hover:bg-emerald-500' },
  { name: 'green', bg: 'bg-green-500', darkBg: 'dark:bg-green-400', hoverBg: 'hover:bg-green-600', darkHoverBg: 'dark:hover:bg-green-500' },
  { name: 'lime', bg: 'bg-lime-500', darkBg: 'dark:bg-lime-400', hoverBg: 'hover:bg-lime-600', darkHoverBg: 'dark:hover:bg-lime-500' },
  { name: 'amber', bg: 'bg-amber-500', darkBg: 'dark:bg-amber-400', hoverBg: 'hover:bg-amber-600', darkHoverBg: 'dark:hover:bg-amber-500' },
  // For neutral-ish primary options, we use !bg to override potential default UButton styling if color prop is not 'primary'
  { name: 'stone', bg: '!bg-stone-500', darkBg: '', hoverBg: 'hover:!bg-stone-400', darkHoverBg: '' },
  { name: 'neutral', bg: '!bg-neutral-500', darkBg: '', hoverBg: 'hover:!bg-neutral-400', darkHoverBg: '' },
  { name: 'zinc', bg: '!bg-zinc-500', darkBg: '', hoverBg: 'hover:!bg-zinc-400', darkHoverBg: '' },
  { name: 'cool', bg: '!bg-neutral-500', darkBg: '', hoverBg: 'hover:!bg-neutral-400', darkHoverBg: '' }, // Tailwind's neutral can be used for "cool" if you don't have a separate 'cool' palette
  { name: 'slate', bg: '!bg-slate-500', darkBg: '', hoverBg: 'hover:!bg-slate-400', darkHoverBg: '' },
];

const primaryColors = primaryColorDefs.map(color => ({
  name: color.name,
  bgClass: color.bg,
  darkBgClass: color.darkBg,
  hoverBgClass: color.hoverBg,
  darkHoverBgClass: color.darkHoverBg,
}));

const neutralColorDefs = [
  { name: 'stone', bg: 'bg-stone-400', darkBg: 'dark:bg-stone-700', hoverBg: 'hover:bg-stone-500', darkHoverBg: 'dark:hover:bg-stone-600' },
  { name: 'neutral', bg: 'bg-neutral-400', darkBg: 'dark:bg-neutral-700', hoverBg: 'hover:bg-neutral-500', darkHoverBg: 'dark:hover:bg-neutral-600' },
  { name: 'zinc', bg: 'bg-zinc-400', darkBg: 'dark:bg-zinc-700', hoverBg: 'hover:bg-zinc-500', darkHoverBg: 'dark:hover:bg-zinc-600' },
  { name: 'cool', bg: 'bg-neutral-400', darkBg: 'dark:bg-neutral-700', hoverBg: 'hover:bg-neutral-500', darkHoverBg: 'dark:hover:bg-neutral-600' }, // Using Tailwind 'neutral' for 'cool'
  { name: 'slate', bg: 'bg-slate-400', darkBg: 'dark:bg-slate-700', hoverBg: 'hover:bg-slate-500', darkHoverBg: 'dark:hover:bg-slate-600' },
];

const neutralColors = neutralColorDefs.map(color => ({
  name: color.name,
  bgClass: color.bg,
  darkBgClass: color.darkBg,
  hoverBgClass: color.hoverBg,
  darkHoverBgClass: color.darkHoverBg,
}));


let intervalId: ReturnType<typeof setInterval> | null = null;

// Full list of primary colors available for the RGB cycle
const cycleColorNames = primaryColorDefs.map(c => c.name);

const startColorCycle = () => {
  if (!appConfig.ui || !appConfig.ui.colors) return;
  let index = cycleColorNames.indexOf(appConfig.ui.colors.primary);
  if (index === -1) { index = 0; }
  intervalId = setInterval(() => {
    index = (index + 1) % cycleColorNames.length;
    appConfig.ui.colors.primary = cycleColorNames[index];
  }, 1000);
};

const stopColorCycle = () => {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
};

watch(() => ui.trunOnRGB, (v) => {
  if (v) {
    startColorCycle();
  } else {
    stopColorCycle();
  }
}, { immediate: true }); 

onUnmounted(() => stopColorCycle());

</script>