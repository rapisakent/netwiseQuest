export function loadLocalAvatar(userId?: string): string {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return '';
    return window.localStorage.getItem(`netwise_avatar_${userId || 'default'}`) || '';
  } catch {
    return '';
  }
}

export function saveLocalAvatar(userId: string | undefined, dataUrl: string): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const key = `netwise_avatar_${userId || 'default'}`;
    if (!dataUrl) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, dataUrl);
    }
  } catch {
    // ignore storage quota failures
  }
}

export async function processAvatarFile(file: File): Promise<string> {
  if (!/^image\/(png|jpeg|jpg|webp|gif)$/i.test(file.type)) {
    throw new Error('Select a PNG, JPG, WEBP, or GIF image.');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
    el.src = dataUrl;
  });

  const targetSize = 256;
  const canvas = document.createElement('canvas');
  canvas.width = targetSize;
  canvas.height = targetSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Image processing unavailable.');

  const side = Math.min(img.width, img.height);
  const sx = Math.max(0, (img.width - side) / 2);
  const sy = Math.max(0, (img.height - side) / 2);

  ctx.fillStyle = '#0a0818';
  ctx.fillRect(0, 0, targetSize, targetSize);
  ctx.drawImage(img, sx, sy, side, side, 0, 0, targetSize, targetSize);

  return canvas.toDataURL('image/jpeg', 0.85);
}
