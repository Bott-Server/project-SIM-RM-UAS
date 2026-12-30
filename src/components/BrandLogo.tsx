import React from 'react';
import logoStikes from '../assets/logo-stikes.png';

interface BrandLogoProps {
  size?: number;
  className?: string;
  /** Gunakan latar putih bulat agar lambang tampak kontras di atas sidebar biru tua */
  badge?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 44,
  className = '',
  badge = true,
}) => {
  if (!badge) {
    return (
      <img
        src={logoStikes}
        alt="Logo Rumah Sakit STIKES Hang Tuah Surabaya"
        width={size}
        height={size}
        className={`shrink-0 object-contain drop-shadow-sm ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-white p-1 shadow-sm ring-1 ring-slate-200/80 ${className}`}
      style={{ width: size, height: size }}
      aria-label="Logo Rumah Sakit STIKES Hang Tuah Surabaya"
    >
      <img
        src={logoStikes}
        alt="Logo Rumah Sakit STIKES Hang Tuah Surabaya"
        className="h-full w-full object-contain"
      />
    </div>
  );
};

/**
 * Mengonversi file logo PNG resmi menjadi Data URL PNG agar dapat disematkan ke laporan PDF (jsPDF).
 */
export async function getBrandLogoPngDataUrl(px = 240): Promise<string | null> {
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const loaded = await new Promise<boolean>((resolve) => {
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = logoStikes;
    });
    if (!loaded) return null;

    const canvas = document.createElement('canvas');
    const ratio = img.naturalHeight > 0 ? img.naturalWidth / img.naturalHeight : 1;
    if (ratio >= 1) {
      canvas.width = px;
      canvas.height = Math.round(px / ratio);
    } else {
      canvas.height = px;
      canvas.width = Math.round(px * ratio);
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}
