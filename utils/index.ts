export function genGuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function goToWhatsapp(message: string) {
  const whatsappNumber = useRuntimeConfig().public.whatsappNumber;
  const encodedMessage = encodeURIComponent(message);
  window.open(`https://wa.me/${whatsappNumber}?text=${encodedMessage}`, '_blank');
}

export function truncate(str: string, length: number) {
  return str.length > length ? str.slice(0, length) + '…' : str;
}

export function truncateWithEllipsis(str: string, front = 3, back = 3) {
  if (str.length <= front + back) {
    return str;
  }
  return `${str.slice(0, front)}…${str.slice(-back)}`;
}

export function stringToDate(str: string) {
  return new Date(str);
}

export function formatDate(date: Date | string, locale: string = 'en-US') {
  if (typeof date === 'string') {
    date = stringToDate(date);
  }
  return date.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  });
}

export function formatTime(date: Date | string, locale: string = 'en-US') {
  if (typeof date === 'string') {
    date = stringToDate(date);
  }
  return date.toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatDateTime(date: Date | string, locale: string = 'en-US') {
  if (typeof date === 'string') {
    date = stringToDate(date);
  }
  return date.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatLongDateTime(date: Date | string, locale: string = 'en-US') {
  if (typeof date === 'string') {
    date = stringToDate(date);
  }
  return date.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function calculateTimeDifference(date1: Date | string, date2: Date | string) {
  const diff = new Date(date2).getTime() - new Date(date1).getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);
  return { days, hours, minutes, seconds };
}

export function cleanUrl(url: string) {
  // Split the URL into protocol and path parts
  const urlParts = url.match(/^(https?:\/\/)(.*)$/);
  if (!urlParts) {
    // If no protocol, just clean the path
    return url.replace(/\/\/+/g, '/');
  }

  const [, protocol, path] = urlParts;
  // Clean multiple consecutive slashes in the path part only
  const cleanPath = path.replace(/\/\/+/g, '/');
  return protocol + cleanPath;
}

export function getUrlFromVideoId(videoId: string): string | null {
  if (videoId.includes('instagram')) {
    return `https://www.instagram.com/reel/${videoId.split('/')[1]}`;
  } else if (videoId.includes('youtube')) {
    return `https://www.youtube.com/watch?v=${videoId.split('/')[1]}`;
  }
  return null;
}

export function getPlatformFromVideoId(videoId: string) {
  if (videoId.includes('instagram')) {
    return 'instagram';
  } else if (videoId.includes('tiktok')) {
    return 'tiktok';
  } else if (videoId.includes('youtube')) {
    return 'youtube';
  } else if (videoId.includes('linkedin')) {
    return 'linkedin';
  }
  return null;
}

export function firstLetterToUpperCase(str: string) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function returnARandomProgessArray(
  minInterval: number = 0.01,
  maxInterval: number = 0.05,
): number[] {
  const interval = Math.random() * (maxInterval - minInterval) + minInterval;
  const array = [];
  for (let i = 0; i < 100; i += interval) {
    array.push(i);
  }
  return array;
}
