import { readMultipartFormData } from 'h3';
import type { H3Event, MultiPartData } from 'h3';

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
  'image/tiff'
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
  'video/quicktime'
];

export async function parseMultipart(event: H3Event): Promise<ParsedMultipart> {
  const formData = await readMultipartFormData(event);
  
  if (!formData) {
    return { images: [], videos: [], otherFiles: [] };
  }

  const images: ParsedFile[] = [];
  const videos: ParsedFile[] = [];
  const otherFiles: ParsedFile[] = [];

  for (const item of formData) {
    if (!item.filename || !item.data || !item.type) {
      continue; // Skip non-file items
    }

    const file: ParsedFile = {
      filename: item.filename,
      data: Buffer.from(item.data),
      contentType: item.type,
      size: item.data.length
    };

    if (IMAGE_MIME_TYPES.includes(item.type.toLowerCase())) {
      images.push(file);
    } else if (VIDEO_MIME_TYPES.includes(item.type.toLowerCase())) {
      videos.push(file);
    } else {
      otherFiles.push(file);
    }
  }

  return { images, videos, otherFiles };
}
