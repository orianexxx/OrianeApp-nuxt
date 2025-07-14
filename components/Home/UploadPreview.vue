<template>
  <div
    v-if="files.length > 0"
    class="w-full px-4 pb-4"
  >
    <div
      class="flex flex-wrap w-full justify-center items-center gap-3"
      :class="gridClass"
    >
      <div
        v-for="(file, index) in files"
        :key="file.id"
        class="relative group rounded-xl overflow-hidden max-w-40"
      >
        <!-- Image preview -->
        <div
          v-if="file.type.startsWith('image/')"
          class="aspect-[9/16] relative w-32 mx-auto"
        >
          <img
            :src="file.preview"
            :alt="file.name"
            class="w-full h-full object-cover"
          >
        </div>

        <!-- Video preview -->
        <div
          v-else-if="file.type.startsWith('video/')"
          class="aspect-[9/16] relative w-32 mx-auto"
        >
          <video
            :src="file.preview"
            class="w-full h-full object-cover"
            controls
            preload="metadata"
          >
            Your browser does not support the video tag.
          </video>
        </div>

        <!-- Upload progress overlay -->
        <div
          v-if="file.status === 'uploading'"
          class="absolute inset-0 bg-black/50 flex items-center justify-center"
        >
          <div class="flex flex-col items-center space-y-2">
            <div
              class="w-8 h-8 border-2 border-white/30 border-t-white rounded-full
                animate-spin"
            />
            <!-- <span class="text-white text-sm">
              {{ $t('home.uploadPreview.uploading') }}</span> -->
          </div>
        </div>

        <!-- Upload success overlay -->
        <div
          v-if="showUploadCheck && file.status === 'uploaded'"
          class="absolute top-1 right-1 bg-green-500 text-white rounded-full
            p-1 w-6 h-6 flex items-center justify-center"
        >
          <Icon
            name="i-hugeicons-tick-02"
          />
        </div>

        <!-- Upload error overlay -->
        <div
          v-if="file.status === 'error'"
          class="absolute inset-0 bg-red-500/20 flex items-center justify-center"
        >
          <div class="flex flex-col items-center space-y-2 px-4">
            <Icon
              name="i-hugeicons-alert-circle"
              class="w-8 h-8 text-red-500"
            />
            <span class="text-red-500 text-sm">
              {{ $t('home.uploadPreview.error') }}
              {{ file.error }}
            </span>
          </div>
        </div>

        <!-- Remove button -->
        <button
          v-if="file.status !== 'uploading'"
          class="absolute top-1 left-1 bg-black/50 hover:bg-black/70 text-white
            rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity
            w-6 h-6 flex items-center justify-center"
          @click="removeFile(index)"
        >
          <Icon
            name="i-hugeicons-cancel-01"
            class="w-4 h-4"
          />
        </button>

        <!-- File info -->
        <div
          class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70
            to-transparent p-2"
        >
          <p class="text-white text-xs truncate">
            {{ file.name }}
          </p>
        </div>
      </div>
    </div>
    <CommonBtnProgress
      v-if="progress < 100 && progress > 0"
      :label="label"
      class="mt-2"
      :progress="progress"
      :loading="loading"
    />
  </div>
</template>

<script setup lang="ts">
export interface UploadFile {
  id: string;
  name: string;
  type: string;
  size: number;
  preview: string;
  status: 'uploading' | 'uploaded' | 'error';
  file?: File;
  error?: string;
  contentId?: string;
}

interface Props {
  files: UploadFile[];
  showUploadCheck?: boolean;
  label: string;
  progress: number;
  loading?: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  removeFile: [index: number];
}>();

const removeFile = (index: number) => {
  emit('removeFile', index);
};

const gridClass = computed(() => {
  const count = props.files.length;
  if (count === 1) return 'grid-cols-1';
  if (count === 2) return 'grid-cols-2';
  if (count === 3) return 'grid-cols-3';
  return 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4';
});
</script>
