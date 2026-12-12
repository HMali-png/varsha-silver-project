'use client';

import { useEffect, useRef, useState, type ChangeEvent } from 'react';

export function ProductEditGuard() {
  const marker=useRef<HTMLSpanElement>(null);
  const [dirty,setDirty]=useState(false);
  useEffect(()=>{
    const form=marker.current?.closest('form');
    if (!form) return;
    const values=()=>JSON.stringify(Array.from(new FormData(form).entries()));
    const initial=values();
    let changed=false;
    let submitting=false;
    const refresh=()=>{
      submitting=false;
      changed=values()!==initial;
      setDirty(changed);
    };
    const protect=(event:BeforeUnloadEvent)=>{
      if (!changed || submitting || document.body.hidden) return;
      event.preventDefault();
      event.returnValue=true;
    };
    const submit=(event:SubmitEvent)=>{
      submitting=true;
      queueMicrotask(()=>{if (event.defaultPrevented) submitting=false;});
    };
    form.addEventListener('input',refresh);
    form.addEventListener('change',refresh);
    form.addEventListener('submit',submit);
    window.addEventListener('beforeunload',protect);
    window.addEventListener('pageshow',refresh);
    return ()=>{
      form.removeEventListener('input',refresh);
      form.removeEventListener('change',refresh);
      form.removeEventListener('submit',submit);
      window.removeEventListener('beforeunload',protect);
      window.removeEventListener('pageshow',refresh);
    };
  },[]);
  return <span ref={marker} role="status" className="wide" hidden={!dirty}>Unsaved product changes. Save before leaving.</span>;
}

type Selection = { original: File; file: File; url: string; turns: number; square: boolean };
const maxFiles = 8;
const batchLimit = 6_000_000;

async function preparePhoto(original: File, turns = 0, square = false): Promise<Selection> {
  if (original.size > 25_000_000) throw new Error('Choose a photo under 25 MB.');
  let source = URL.createObjectURL(original);
  try {
    const image = new Image();
    image.src = source;
    try {
      await image.decode();
    } catch {
      const { heicTo, isHeic } = await import('heic-to/next');
      if (!(await isHeic(original))) throw new Error('Unsupported image format.');
      const jpeg = await heicTo({blob:original,type:'image/jpeg',quality:.92});
      URL.revokeObjectURL(source);
      source=URL.createObjectURL(jpeg);
      image.src=source;
      await image.decode();
    }
    const width = square ? Math.min(image.naturalWidth, image.naturalHeight) : image.naturalWidth;
    const height = square ? width : image.naturalHeight;
    const scale = Math.min(1, 1800 / Math.max(width, height));
    const outputWidth = Math.max(1, Math.round(width * scale));
    const outputHeight = Math.max(1, Math.round(height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = turns % 2 ? outputHeight : outputWidth;
    canvas.height = turns % 2 ? outputWidth : outputHeight;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('This browser could not prepare the photo.');
    context.translate(canvas.width / 2, canvas.height / 2);
    context.rotate(turns * Math.PI / 2);
    context.fillStyle = '#fff';
    context.fillRect(-outputWidth / 2, -outputHeight / 2, outputWidth, outputHeight);
    context.drawImage(image, (image.naturalWidth - width) / 2, (image.naturalHeight - height) / 2,
      width, height, -outputWidth / 2, -outputHeight / 2, outputWidth, outputHeight);
    let blob: Blob | null = null;
    for (const quality of [.88, .75, .6, .45]) {
      blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
      if (blob && blob.size <= batchLimit / maxFiles) break;
    }
    if (!blob || blob.size > batchLimit / maxFiles) throw new Error('Choose a smaller photo.');
    const file = new File([blob], original.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
    return { original, file, url: URL.createObjectURL(file), turns, square };
  } finally {
    URL.revokeObjectURL(source);
  }
}

const draftKey='varsha.new-product.description';
const draftFields=['name','category','description','imageAlt'];

export function ProductPhotoPicker({single=false,newProduct=false}:{single?:boolean;newProduct?:boolean}) {
  const [draftStatus,setDraftStatus]=useState('');
  const saved=useRef(false);
  const limit=single ? 1 : maxFiles;
  const anchor = useRef<HTMLDivElement>(null);
  const selections = useRef<Selection[]>([]);
  const preparing = useRef(false);
  const upload = useRef<XMLHttpRequest | null>(null);
  const [photos, setPhotos] = useState<Selection[]>([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);

  useEffect(() => {
    const form = anchor.current?.closest('form');
    const textField=(name:string)=>{
      const field=form?.elements.namedItem(name);
      return field instanceof HTMLInputElement||field instanceof HTMLTextAreaElement||field instanceof HTMLSelectElement ? field : null;
    };
    if (newProduct) {
      try {
        const draft=JSON.parse(sessionStorage.getItem(draftKey)||'null');
        if (draft && draft.expires>Date.now()) {
          for (const name of draftFields) {
            const field=textField(name);
            if (field && typeof draft[name]==='string') field.value=draft[name];
          }
          setDraftStatus('Restored descriptive text. Recheck the details and add photos, prices and stock before saving.');
        } else sessionStorage.removeItem(draftKey);
      } catch {setDraftStatus('Tab recovery unavailable. Save a draft before leaving.');}
    }
    const remember=()=>{
      if (!newProduct) return;
      try {
        const fields=Object.fromEntries(draftFields.map(name=>[name,textField(name)?.value||'']));
        if (fields.name||fields.description||fields.imageAlt) {
          sessionStorage.setItem(draftKey,JSON.stringify({...fields,expires:Date.now()+1800000}));
          setDraftStatus('Descriptive text saved in this tab for 30 minutes. Save the product to keep photos, prices and stock.');
        } else {
          sessionStorage.removeItem(draftKey);
          setDraftStatus('');
        }
      } catch {setDraftStatus('Tab recovery unavailable. Save a draft before leaving.');}
    };
    const protect=(event:BeforeUnloadEvent)=>{
      if (saved.current || document.body.hidden || (!selections.current.length&&!preparing.current)) return;
      event.preventDefault();
      event.returnValue=true;
    };
    form?.addEventListener('input',remember);
    window.addEventListener('beforeunload',protect);
    const attach = (event: FormDataEvent) => {
      for (const { file } of selections.current) event.formData.append('image', file);
    };
    const submit = (event: SubmitEvent) => {
      if (preparing.current || upload.current) {
        event.preventDefault();
        return;
      }
      if (!form || (!newProduct && !selections.current.length)) return;
      event.preventDefault();
      const request = new XMLHttpRequest();
      upload.current = request;
      setMessage('');
      setProgress(0);
      const failed = (message: string) => {
        upload.current = null;
        setProgress(null);
        setMessage(message);
      };
      request.upload.onprogress = event => {
        if (event.lengthComputable) setProgress(Math.round(100 * event.loaded / event.total));
      };
      request.onload = () => {
        const destination = new URL(request.responseURL || form.action);
        const error = destination.searchParams.get('error');
        if (request.status >= 400 || error) {
          failed(error || (request.status === 401 ? 'Your session expired. Sign in again in another tab, then retry.' : 'Save failed. Submit the form again to retry.'));
          return;
        }
        if (newProduct && !/^\/admin\/products\/(new|[0-9]+)$/.test(destination.pathname)) {
          failed('Save not confirmed. Sign in again and retry.');
          return;
        }
        saved.current=true;
        if (newProduct) {
          try { sessionStorage.removeItem(draftKey); } catch { /* storage is optional */ }
        }
        window.location.assign(destination.href);
      };
      request.onerror = () => failed('Connection lost. Check your connection and submit the form again.');
      request.ontimeout = () => failed('Upload timed out. Check your connection and try again.');
      request.open('POST', form.action);
      request.timeout = 120_000;
      request.send(new FormData(form, event.submitter));
    };
    form?.addEventListener('formdata', attach);
    form?.addEventListener('submit', submit);
    return () => {
      form?.removeEventListener('input',remember);
      window.removeEventListener('beforeunload',protect);
      form?.removeEventListener('formdata', attach);
      form?.removeEventListener('submit', submit);
      upload.current?.abort();
      for (const photo of selections.current) URL.revokeObjectURL(photo.url);
    };
  }, [newProduct]);

  async function select(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (preparing.current || upload.current) return;
    preparing.current = true;
    setBusy(true);
    const next = [...selections.current];
    let failure = '';
    for (const file of files) {
      if (next.length >= limit) {
        failure = single ? 'Remove the selected photo to choose another.' : 'Choose up to eight photos. Add more after saving.';
        break;
      }
      if (next.some(({ original }) => original.name === file.name && original.size === file.size && original.lastModified === file.lastModified)) continue;
      try {
        next.push(await preparePhoto(file));
      } catch {
        failure = 'One photo could not be opened or compressed. Try JPEG or use Most Compatible in iPhone Camera settings.';
      }
    }
    selections.current = next;
    setPhotos(next);
    setMessage(failure);
    preparing.current = false;
    setBusy(false);
  }

  async function edit(index: number, rotate: boolean) {
    if (preparing.current || upload.current) return;
    const photo = selections.current[index];
    preparing.current = true;
    setBusy(true);
    try {
      const next = await preparePhoto(photo.original, rotate ? (photo.turns + 1) % 4 : photo.turns, rotate ? photo.square : !photo.square);
      URL.revokeObjectURL(photo.url);
      selections.current = selections.current.map((item, position) => position === index ? next : item);
      setPhotos(selections.current);
      setMessage('');
    } catch {
      setMessage('This photo could not be edited.');
    } finally {
      preparing.current = false;
      setBusy(false);
    }
  }

  function remove(index: number) {
    URL.revokeObjectURL(selections.current[index].url);
    selections.current = selections.current.filter((_, position) => position !== index);
    setPhotos(selections.current);
    setMessage('');
  }

  const disabled = busy || progress !== null;
  return <div className="wide stack" ref={anchor}>
    {newProduct&&draftStatus&&<small role="status">{draftStatus}</small>}
    <div className="inline">
      <label className="button outline photo-picker">Take photo<input type="file" accept="image/*" capture="environment" onChange={select} disabled={disabled}/></label>
      <label className="button outline photo-picker">Choose from gallery<input type="file" accept="image/*,.heic,.heif" multiple={!single} onChange={select} disabled={disabled}/></label>
    </div>
    <noscript><label>Upload photos<input name="image" type="file" accept="image/jpeg,image/png,image/webp" multiple={!single}/></label></noscript>
    <small>{single?'Choose a replacement photo.':'Up to eight photos. Your browser compresses them before upload.'}</small>
    {busy && <p role="status">Preparing photos…</p>}
    {progress !== null && <label>{progress === 100 ? 'Saving product photos…' : 'Uploading photos'}<progress value={progress} max={100}/></label>}
    {message && <p role="status">{message}</p>}
    {photos.length > 0 && <div className="photo-admin">{photos.map(({ file, url, square }, index) => <div key={url} className="stack">
      <img src={url} alt={file.name} width={160} height={120}/>
      <div className="inline">
        <button type="button" className="outline" onClick={() => edit(index, true)} disabled={disabled}>Rotate</button>
        <button type="button" className="outline" onClick={() => edit(index, false)} disabled={disabled}>{square ? 'Undo crop' : 'Square crop'}</button>
        <button type="button" className="outline" onClick={() => remove(index)} disabled={disabled}>Remove</button>
      </div>
    </div>)}</div>}
    <details><summary>Jewellery photography guide</summary><p>Use diffused light and a plain background. Take a front view, a side view and close-ups of the design. Include a readable hallmark photo if present and a wearing photo if available.</p></details>
  </div>;
}
