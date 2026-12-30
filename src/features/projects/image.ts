import { isAvatarFile } from '@/features/members/avatar';

const signatures = {
  'image/jpeg': {
    extension: 'jpg',
    valid: (bytes: Uint8Array) => bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255,
  },
  'image/png': {
    extension: 'png',
    valid: (bytes: Uint8Array) =>
      bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71,
  },
  'image/webp': {
    extension: 'webp',
    valid: (bytes: Uint8Array) =>
      String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' &&
      String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP',
  },
} as const;

export async function readProjectImage(file: unknown) {
  if (!isAvatarFile(file)) return { error: 'Elegí una imagen PNG, JPG o WebP de hasta 2 MB.' };

  const bytes = new Uint8Array(await file.arrayBuffer());
  const signature = signatures[file.type as keyof typeof signatures];
  if (!signature?.valid(bytes)) return { error: 'El archivo no coincide con el formato de imagen.' };

  return { file, bytes, extension: signature.extension };
}

export function projectArtworkPath(project: {
  logo_path?: string | null;
  cover_path?: string | null;
}) {
  return project.logo_path || project.cover_path || null;
}
