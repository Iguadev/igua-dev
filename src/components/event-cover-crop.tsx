'use client';

import { useEffect, useRef, useState } from 'react';
import { ActionForm } from '@/components/action-form';
import { uploadEventCover } from '@/features/admin/actions';

const coverWidth = 1280;
const coverHeight = 720;
const ratio = coverWidth / coverHeight;
const accepted = 'image/png,image/jpeg,image/webp';

export function EventCoverCrop({
  eventId,
  labels,
}: {
  eventId: string;
  labels: {
    submit: string;
    file: string;
    drop: string;
    crop: string;
    horizontal: string;
    vertical: string;
    invalid: string;
  };
}) {
  const [original, setOriginal] = useState<File | null>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [position, setPosition] = useState(50);
  const [crop, setCrop] = useState<{ file: File; url: string } | null>(null);
  const [invalid, setInvalid] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  function selectImage(file: File | null) {
    const badFile = Boolean(
      file && (!accepted.split(',').includes(file.type) || file.size > 12 * 1024 * 1024),
    );
    setCrop(null);
    setImage(null);
    setPosition(50);
    setInvalid(badFile);
    setOriginal(badFile ? null : file);
  }

  useEffect(() => {
    if (!original) return;
    let active = true;
    const url = URL.createObjectURL(original);
    const source = new window.Image();
    source.src = url;
    void source.decode().then(
      () => {
        if (active) setImage(source);
      },
      () => {
        if (active) setInvalid(true);
      },
    );
    return () => {
      active = false;
      URL.revokeObjectURL(url);
    };
  }, [original]);

  useEffect(() => {
    if (!image) return;
    let active = true;
    let url: string | undefined;
    const canvas = document.createElement('canvas');
    canvas.width = coverWidth;
    canvas.height = coverHeight;
    const context = canvas.getContext('2d');
    if (!context) return;
    const { naturalWidth: width, naturalHeight: height } = image;
    const sourceWidth = Math.min(width, height * ratio);
    const sourceHeight = Math.min(height, width / ratio);
    const horizontal = ((width - sourceWidth) * position) / 100;
    const vertical = ((height - sourceHeight) * position) / 100;
    context.fillStyle = '#111613';
    context.fillRect(0, 0, coverWidth, coverHeight);
    context.drawImage(
      image,
      horizontal,
      vertical,
      sourceWidth,
      sourceHeight,
      0,
      0,
      coverWidth,
      coverHeight,
    );
    canvas.toBlob(
      (blob) => {
        if (!active) return;
        if (!blob) {
          setInvalid(true);
          return;
        }
        url = URL.createObjectURL(blob);
        setCrop({ file: new File([blob], 'portada.jpg', { type: 'image/jpeg' }), url });
      },
      'image/jpeg',
      0.9,
    );
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [image, position]);

  function replaceUpload(form: HTMLFormElement) {
    if (!crop) return false;
    const input = form.elements.namedItem('cover');
    if (!(input instanceof HTMLInputElement)) return false;
    const files = new DataTransfer();
    files.items.add(crop.file);
    input.files = files.files;
    return true;
  }

  const movable = image && Math.abs(image.naturalWidth / image.naturalHeight - ratio) > 0.005;
  return (
    <ActionForm
      action={uploadEventCover}
      submit={labels.submit}
      preserveDraftOnError
      showSaveProgress
      validateSubmit={replaceUpload}
      disabled={invalid || Boolean(original && !crop)}
    >
      <input type="hidden" name="id" value={eventId} />
      <div
        className="grid gap-2 rounded-panel border border-dashed border-border px-4 py-3"
        onDragOver={(event) => {
          if (!event.dataTransfer.types.includes('Files')) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = 'copy';
        }}
        onDrop={(event) => {
          if (!event.dataTransfer.types.includes('Files')) return;
          event.preventDefault();
          const file = event.dataTransfer.files[0];
          if (!file || !fileInput.current) return;
          const transfer = new DataTransfer();
          transfer.items.add(file);
          fileInput.current.files = transfer.files;
          selectImage(file);
        }}
      >
        <label htmlFor="cover">{labels.file}</label>
        <p id="cover-drop-help" className="text-caption text-muted-foreground">
          {labels.drop}
        </p>
        <input
          ref={fileInput}
          id="cover"
          type="file"
          name="cover"
          accept={accepted}
          required
          aria-describedby="cover-drop-help"
          className="max-w-full"
          onChange={(event) => selectImage(event.currentTarget.files?.[0] ?? null)}
        />
      </div>
      {crop && (
        // A client-generated object URL always contains the exact image sent to the server.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={crop.url}
          alt={labels.crop}
          width={coverWidth}
          height={coverHeight}
          className="w-full rounded-lg border border-border"
        />
      )}
      {movable && (
        <div>
          <label htmlFor="cover-position">
            {image.naturalWidth / image.naturalHeight > ratio ? labels.horizontal : labels.vertical}
          </label>
          <input
            id="cover-position"
            type="range"
            min={0}
            max={100}
            value={position}
            onChange={(event) => {
              setCrop(null);
              setPosition(event.currentTarget.valueAsNumber);
            }}
          />
        </div>
      )}
      {invalid && (
        <p className="form-message error" role="alert">
          {labels.invalid}
        </p>
      )}
    </ActionForm>
  );
}
