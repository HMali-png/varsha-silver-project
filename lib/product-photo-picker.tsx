'use client';

import { useEffect, useRef, useState, type ChangeEvent } from 'react';

type Selection = { file: File; url: string };

export function ProductPhotoPicker() {
  const anchor = useRef<HTMLDivElement>(null);
  const selections = useRef<Selection[]>([]);
  const [photos, setPhotos] = useState<Selection[]>([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const form = anchor.current?.closest('form');
    const attach = (event: FormDataEvent) => {
      for (const { file } of selections.current) event.formData.append('image', file);
    };
    form?.addEventListener('formdata', attach);
    return () => {
      form?.removeEventListener('formdata', attach);
      for (const photo of selections.current) URL.revokeObjectURL(photo.url);
    };
  }, []);

  function select(event: ChangeEvent<HTMLInputElement>) {
    const next = [...selections.current];
    let message = '';
    for (const file of Array.from(event.target.files ?? [])) {
      if (next.some(({ file: old }) => old.name === file.name && old.size === file.size && old.lastModified === file.lastModified)) continue;
      if (next.length >= 8 || next.reduce((total, photo) => total + photo.file.size, file.size) > 6_000_000) {
        message = 'Choose up to 8 photos with a combined size of 6 MB. Add more photos after saving.';
        break;
      }
      next.push({ file, url: URL.createObjectURL(file) });
    }
    event.target.value = '';
    selections.current = next;
    setPhotos(next);
    setMessage(message);
  }

  function remove(index: number) {
    URL.revokeObjectURL(selections.current[index].url);
    selections.current = selections.current.filter((_, position) => position !== index);
    setPhotos(selections.current);
    setMessage('');
  }

  return <div className="wide stack" ref={anchor}>
    <div className="inline">
      <label className="button outline photo-picker">Take photo<input type="file" accept="image/*" capture="environment" onChange={select}/></label>
      <label className="button outline photo-picker">Choose from gallery<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={select}/></label>
    </div>
    <small>JPEG, PNG or WebP. Up to 8 photos and 6 MB combined.</small>
    {message && <p role="status">{message}</p>}
    {photos.length > 0 && <div className="photo-admin">{photos.map(({ file, url }, index) => <div key={url} className="stack">
      <img src={url} alt={file.name} width={160} height={120}/>
      <button type="button" className="outline" onClick={() => remove(index)}>Remove photo {index + 1}</button>
    </div>)}</div>}
    <details><summary>Jewellery photography guide</summary><p>Use diffused light and a plain background. Take a front view, a side view and close-ups of the design. Include a readable hallmark photo if present and a wearing photo if available.</p></details>
  </div>;
}
