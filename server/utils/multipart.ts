import { readMultipartFormData } from 'h3';
import type { H3Event } from 'h3';

export interface ParsedFile {
  filename: string;
  data: Buffer;
  contentType: string;
  size: number;
}

export interface ParsedMultipart {
  images: ParsedFile[];
  videos: ParsedFile[];
  otherFiles: ParsedFile[];
}

const IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml',
  'image/bmp',
  'image/tiff',
];

const VIDEO_MIME_TYPES = [
  'video/mp4',
  'video/avi',
  'video/mov',
  'video/wmv',
  'video/flv',
  'video/webm',
  'video/mkv',
  'video/m4v',
  'video/3gp',
  'video/quicktime',
];

export async function parseMultipart(event: H3Event): Promise<ParsedMultipart> {
  console.log('=== parseMultipart Debug Start ===');

  try {
    const formData = await readMultipartFormData(event);
    console.log('readMultipartFormData result:', {
      isNull: formData === null,
      isUndefined: formData === undefined,
      length: formData ? formData.length : 0,
    });

    if (!formData) {
      console.log('No form data found, returning empty arrays');
      return { images: [], videos: [], otherFiles: [] };
    }

    console.log('Form data items:', formData.map(item => ({
      name: item.name,
      filename: item.filename,
      type: item.type,
      dataLength: item.data ? item.data.length : 0,
    })));

    const images: ParsedFile[] = [];
    const videos: ParsedFile[] = [];
    const otherFiles: ParsedFile[] = [];

    for (const item of formData) {
      if (!item.filename || !item.data || !item.type) {
        console.log('Skipping non-file item:', {
          name: item.name,
          filename: item.filename,
          hasData: !!item.data,
          type: item.type,
        });
        continue; // Skip non-file items
      }

      const file: ParsedFile = {
        filename: item.filename,
        data: Buffer.from(item.data),
        contentType: item.type,
        size: item.data.length,
      };

      console.log('Processing file:', {
        filename: file.filename,
        contentType: file.contentType,
        size: file.size,
      });

      if (IMAGE_MIME_TYPES.includes(item.type.toLowerCase())) {
        images.push(file);
        console.log('Added to images array');
      } else if (VIDEO_MIME_TYPES.includes(item.type.toLowerCase())) {
        videos.push(file);
        console.log('Added to videos array');
      } else {
        otherFiles.push(file);
        console.log('Added to otherFiles array');
      }
    }

    console.log('Final result:', {
      imagesCount: images.length,
      videosCount: videos.length,
      otherFilesCount: otherFiles.length,
    });

    return { images, videos, otherFiles };
  } catch (error) {
    console.error('Error in parseMultipart:', error);
    throw error;
  }
}
