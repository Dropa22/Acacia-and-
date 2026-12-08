export function formatKes(amount: number, period: 'total' | 'month' = 'total'): string {
  const formatted = new Intl.NumberFormat('en-KE', {
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
  return period === 'month' ? `KSh ${formatted} / mo` : `KSh ${formatted}`;
}

export function formatKenyanPhoneDisplay(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('254') && digits.length === 12) {
    return `+254 ${digits.slice(3, 6)} ${digits.slice(6, 9)} ${digits.slice(9, 12)}`;
  }
  if (digits.startsWith('0') && digits.length === 10) {
    return `+254 ${digits.slice(1, 4)} ${digits.slice(4, 7)} ${digits.slice(7, 10)}`;
  }
  return raw;
}

export function isValidKenyanPhone(raw: string): boolean {
  const cleaned = raw.replace(/[\s\-()]/g, '');
  return /^(?:\+?254|0)(?:7|1)\d{8}$/.test(cleaned);
}

export function buildWhatsAppUrl(whatsapp: string, message: string): string {
  const cleanDigits = whatsapp.replace(/\D/g, '');
  const normalized = cleanDigits.startsWith('0') ? `254${cleanDigits.slice(1)}` : cleanDigits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function slugify(text: string): string {
  const base = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return base.slice(0, 120) || `property-${Date.now()}`;
}

export function createDocumentId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export async function compressImageToDataUrl(
  file: File,
  maxWidth = 1100,
  quality = 0.72
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetW = Math.round(img.width * scale);
        const targetH = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Unable to process image canvas.'));
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        if (dataUrl.length > 230000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.5);
        }
        if (dataUrl.length > 245000) {
          reject(new Error('Image is still too large after compression. Choose a smaller photo.'));
          return;
        }
        resolve(dataUrl);
      };
      img.onerror = () => reject(new Error('Invalid image file selected.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}
