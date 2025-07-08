<template>
  <div
    class="shadow-big-up backdrop-blur-[20px] flex flex-col
      bg-white/60 dark:bg-onyx75 rounded-4xl z-50 pb-[16px]"
  >
    <!-- Upload preview -->
    <HomeUploadPreview
      :files="uploadedFiles"
      class="mt-4"
      @remove-file="removeFile"
    />

    <!-- Text input (hidden when video is uploaded) -->
    <div
      v-if="!hasFiles"
      class="w-full p-4"
    >
      <input
        ref="searchInput"
        v-model="searchQuery"
        type="text"
        :placeholder="$t('home.inputBox.placeholder')"
        :disabled="isSearching"
        class="flex-1 bg-transparent text-black/90 dark:text-white/90
        placeholder-black/50 dark:placeholder-white/50 outline-none
          text-md font-normal p-[4px] w-full focus:outline-none focus:ring-0
          focus:ring-offset-0 focus:border-none focus:bg-transparent
          disabled:opacity-50"
        @keyup.enter="handleSearch"
      >
    </div>

    <div class="w-full px-4 flex justify-between items-center">
      <!-- File upload button -->
      <div class="flex items-center space-x-2">
        <input
          ref="fileInput"
          type="file"
          accept="image/*,video/*"
          class="hidden"
          @change="handleFileUpload"
        >
        <CommonBtnGray
          v-if="!isSearching"
          icon="i-hugeicons-upload-04"
          :disabled="isUploading"
          :class="{ 'animate-pulse': isUploading }"
          @click="triggerFileUpload"
        >
          {{ getUploadButtonText() }}
        </CommonBtnGray>
      </div>

      <!-- Search button -->
      <CommonBtnGray
        :icon="isSearching ? 'i-hugeicons-loading-03' : 'i-hugeicons-arrow-up-02'"
        :disabled="(!searchQuery.trim() && uploadedFiles.length === 0)
          || isSearching || isUploading"
        :class="{ 'animate-spin': isSearching }"
        @click="handleSearch"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { UploadFile } from '~/components/Home/UploadPreview.vue';

interface SearchResult {
  id: string;
  score: number;
  payload: Record<string, unknown>;
}

defineShortcuts({
  'ctrl+k': () => {
    searchInput.value?.focus();
  },
  'enter': () => {
    handleSearch();
  },
});

const emit = defineEmits(['searchStarted', 'searchCompleted', 'searchError']);
const { t } = useI18n();
const { auth } = useStore();

const searchQuery = ref('');
const isSearching = ref(false);
const isUploading = ref(false);
const uploadPhase = ref<'uploading' | 'extracting' | null>(null);
const uploadedFiles = ref<UploadFile[]>([]);
const searchInput = ref<HTMLInputElement>();
const fileInput = ref<HTMLInputElement>();

const hasFiles = computed(() => uploadedFiles.value.length > 0);

const handleSearch = async () => {
  const query = searchQuery.value.trim();
  const hasUploadedFiles = uploadedFiles.value.length > 0;

  if ((!query && !hasUploadedFiles) || isSearching.value) return;

  // Update search query display if there's text
  if (query) {
    searchQuery.value = t('home.inputBox.searching', { searchQuery: query });
  }

  isSearching.value = true;
  emit('searchStarted', query || 'file upload');

  try {
    let results: SearchResult[] = [];

    // Perform search based on what's available
    if (hasUploadedFiles && !query) {
      // File search when only files are uploaded
      const uploadedFile = uploadedFiles.value[0];
      if (uploadedFile.contentId) {
        if (uploadedFile.type.startsWith('image/')) {
          // Image search
          results = await $fetch<SearchResult[]>('/api/core/search/image', {
            method: 'POST',
            body: {
              user_id: auth.user.id,
              image_id: uploadedFile.contentId,
              limit: 50,
            },
            headers: {
              Authorization: `Bearer ${auth.token.accessToken}`,
            },
          });
        } else if (uploadedFile.type.startsWith('video/')) {
          // Video search
          results = await $fetch<SearchResult[]>('/api/core/search/video', {
            method: 'POST',
            body: {
              user_id: auth.user.id,
              video_id: uploadedFile.contentId,
              limit: 50,
            },
            headers: {
              Authorization: `Bearer ${auth.token.accessToken}`,
            },
          });
        }
      }
    } else if (query && !hasUploadedFiles) {
      // Text search when only query is provided
      results = await $fetch<SearchResult[]>('/api/core/search/text', {
        method: 'POST',
        body: {
          prompt: query,
          limit: 10,
        },
        headers: {
          Authorization: `Bearer ${auth.token.accessToken}`,
        },
      });
    } else if (query && hasUploadedFiles) {
      // Both query and files - prioritize file search for now
      const uploadedFile = uploadedFiles.value[0];
      if (uploadedFile.contentId) {
        if (uploadedFile.type.startsWith('image/')) {
          // Image search
          results = await $fetch<SearchResult[]>('/api/core/search/image', {
            method: 'POST',
            body: {
              user_id: auth.user.id,
              image_id: uploadedFile.contentId,
              limit: 50,
            },
            headers: {
              Authorization: `Bearer ${auth.token.accessToken}`,
            },
          });
        } else if (uploadedFile.type.startsWith('video/')) {
          // Video search
          results = await $fetch<SearchResult[]>('/api/core/search/video', {
            method: 'POST',
            body: {
              user_id: auth.user.id,
              video_id: uploadedFile.contentId,
              limit: 50,
            },
            headers: {
              Authorization: `Bearer ${auth.token.accessToken}`,
            },
          });
        }
      }
    }

    emit('searchCompleted', results);

    // Navigate to chat page with search query and/or files
    const chatId = genGuid();
    const params = new URLSearchParams();
    if (query) {
      params.set('text', query);
    }
    if (hasUploadedFiles) {
      const uploadedFile = uploadedFiles.value[0];
      if (uploadedFile.contentId) {
        if (uploadedFile.type.startsWith('image/')) {
          // For image search, pass the contentId
          params.set('imageId', uploadedFile.contentId);
          params.set('searchType', 'image');
        } else if (uploadedFile.type.startsWith('video/')) {
          // For video search, pass the contentId
          params.set('videoId', uploadedFile.contentId);
          params.set('searchType', 'video');
        }
      } else {
        // Fallback to file ID if no contentId
        params.set('files', uploadedFile.id);
      }
    }

    await navigateTo(`/c/${chatId}?${params.toString()}`);
  } catch (error: unknown) {
    console.error('Search failed:', error);
    const errorMessage = (error as Error).message || 'Search failed. Please try again.';
    emit('searchError', errorMessage);
  } finally {
    isSearching.value = false;
  }
};

const triggerFileUpload = () => {
  fileInput.value?.click();
};

// Add image compression utility function
const compressImage = (file: File, maxWidth = 1920, quality = 0.8): Promise<File> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      // Calculate new dimensions
      let { width, height } = img;
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }

      // Set canvas dimensions
      canvas.width = width;
      canvas.height = height;

      // Draw and compress
      ctx?.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (blob) {
            const compressedFile = new File([blob], file.name, {
              type: file.type,
              lastModified: Date.now(),
            });
            resolve(compressedFile);
          } else {
            reject(new Error('Failed to compress image'));
          }
        },
        file.type,
        quality,
      );
    };

    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = URL.createObjectURL(file);
  });
};

const handleFileUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement;
  const files = target.files;

  if (!files || files.length === 0) return;

  // Only allow one file
  const file = files[0];

  // Check file size (limit to 10MB for now to avoid nginx issues)
  const maxFileSize = 10 * 1024 * 1024; // 10MB in bytes
  if (file.size > maxFileSize) {
    console.error('File too large:', file.size, 'bytes');
    // You could show a toast notification here
    return;
  }

  // Check file type
  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'video/mp4',
    'video/avi',
    'video/mov',
    'video/wmv',
  ];
  if (!allowedTypes.includes(file.type)) {
    console.error('Unsupported file type:', file.type);
    // You could show a toast notification here
    return;
  }

  // Clear any existing files
  uploadedFiles.value = [];

  isUploading.value = true;
  uploadPhase.value = 'uploading';

  // Random delay between 2-5 seconds for "uploading" phase
  const uploadDelay = Math.random() * 3000 + 2000; // 2000-5000ms

  setTimeout(() => {
    if (isUploading.value) {
      uploadPhase.value = 'extracting';
    }
  }, uploadDelay);

  // Compress image if it's an image file and larger than 5MB
  let fileToUpload = file;
  if (file.type.startsWith('image/') && file.size > 5 * 1024 * 1024) {
    try {
      console.log('Compressing image...');
      fileToUpload = await compressImage(file);
      const reduction = ((file.size - fileToUpload.size) / file.size * 100).toFixed(1);
      console.log('Image compressed:', {
        originalSize: file.size,
        compressedSize: fileToUpload.size,
        reduction: reduction + '%',
      });

      // Show compression info to user (you can replace this with a toast notification)
      console.log(`Image compressed by ${reduction}% to reduce upload size`);
    } catch (error) {
      console.error('Failed to compress image:', error);
      // Continue with original file if compression fails
    }
  }

  // Additional check: if file is still too large after compression, show error
  if (fileToUpload.size > 8 * 1024 * 1024) { // 8MB limit after compression
    console.error('File still too large after compression:',
      fileToUpload.size,
      'bytes',
    );
    // You could show a toast notification here
    return;
  }

  // Create upload file object with preview
  const fileObj: UploadFile = {
    id: genGuid(),
    name: file.name,
    type: file.type,
    size: fileToUpload.size,
    preview: URL.createObjectURL(file), // Use original file for preview
    status: 'uploading',
    file: fileToUpload, // Use compressed file for upload
  };

  // Add to uploaded files immediately to show preview
  uploadedFiles.value.push(fileObj);

  try {
    const formData = new FormData();
    formData.append('file', fileToUpload);

    // Determine endpoint based on file type
    const endpoint = file.type.startsWith('image/')
      ? '/api/core/content/add-image'
      : '/api/core/content/add-video';

    const response = await $fetch(endpoint, {
      method: 'POST',
      body: formData,
      headers: {
        Authorization: `Bearer ${auth.token.accessToken}`,
      },
    });

    // Check if upload was successful
    const uploadResponse = response as {
      success: boolean;
      message: string;
      data: {
        files: Array<{ contentId: string; success: boolean; error?: string }>;
      };
    };

    const fileIndex = uploadedFiles.value.findIndex(f => f.id === fileObj.id);
    if (fileIndex !== -1) {
      const fileData = uploadResponse.data.files[0];

      // Check if we have a contentId (indicates successful processing)
      if (fileData?.contentId) {
        // Upload was successful (has contentId)
        uploadedFiles.value[fileIndex].status = 'uploaded';
        uploadedFiles.value[fileIndex].contentId = fileData.contentId;
      } else if (uploadResponse.success && fileData?.success) {
        // Alternative success check
        uploadedFiles.value[fileIndex].status = 'uploaded';
        uploadedFiles.value[fileIndex].contentId = fileData?.contentId;
      } else {
        // Upload failed
        uploadedFiles.value[fileIndex].status = 'error';
        const errorMsg = fileData?.error
          || uploadResponse.message
          || 'Upload failed';
        uploadedFiles.value[fileIndex].error = errorMsg;
      }
    }

    // Reset file input
    if (fileInput.value) {
      fileInput.value.value = '';
    }

    // Show success message (you can customize this)
    // emit('uploadCompleted', response);
  } catch (error: unknown) {
    let errorMessage = 'Upload failed. Please try again.';

    // Handle specific error types
    if (error && typeof error === 'object' && 'status' in error) {
      const status = (error as { status: number }).status;
      if (status === 413) {
        errorMessage = `File too large for upload.
          Please try a smaller image or compress it further. Maximum size is 8MB.`;
      } else if (status >= 500) {
        errorMessage = 'Server error. Please try again later.';
      } else if (status === 401) {
        errorMessage = 'Authentication required. Please log in again.';
      }
    } else if (error instanceof Error) {
      errorMessage = error.message;
    }

    console.error('Upload failed:', errorMessage);

    // Update status to error
    fileObj.status = 'error';
    fileObj.error = errorMessage;

    // emit('uploadError', errorMessage);
  } finally {
    isUploading.value = false;
    uploadPhase.value = null;
  }
};

const getUploadButtonText = () => {
  if (!isUploading.value) {
    return t('home.inputBox.upload');
  }

  if (uploadPhase.value === 'uploading') {
    return t('home.inputBox.uploading');
  }

  if (uploadPhase.value === 'extracting') {
    return t('home.inputBox.extracting');
  }

  return t('home.inputBox.uploading');
};

const removeFile = (index: number) => {
  const file = uploadedFiles.value[index];
  if (file.preview) {
    URL.revokeObjectURL(file.preview);
  }
  uploadedFiles.value.splice(index, 1);
};

// Focus input on mount
onMounted(() => {
  searchInput.value?.focus();
});
</script>
