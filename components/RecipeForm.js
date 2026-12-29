'use client';
import { useState, useTransition } from 'react';
import { saveRecipe, signUpload } from '@/app/actions';
import { MEALS, CUISINES, MAX_PHOTOS } from '@/lib/categories';

// Resize on the phone before uploading, to save storage.
async function shrink(file) {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise((ok) => canvas.toBlob(ok, 'image/jpeg', 0.8));
}

export default function RecipeForm({ recipe }) {
  const [form, setForm] = useState({
    title: recipe?.title || '', ingredients: recipe?.ingredients || '', steps: recipe?.steps || '',
    sourceUrl: recipe?.sourceUrl || '', categories: recipe?.categories || [], photos: recipe?.photos || [],
  });
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, startSaving] = useTransition();
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  async function upload(files) {
    setError('');
    setUploading(true);
    try {
      for (const file of [...files].slice(0, MAX_PHOTOS - form.photos.length)) {
        const s = await signUpload().catch(() => {
          throw new Error('Refresh the page and try again.');
        });
        if (!s) throw new Error('Open your profile under My Recipes again.');
        if (!s.cloud || !s.apiKey) throw new Error('Cloudinary is not set up (check CLOUDINARY_URL).');
        const small = await shrink(file).catch(() => {
          throw new Error('This phone could not read the picture.');
        });
        const body = new FormData();
        body.append('file', small, 'photo.jpg');
        body.append('api_key', s.apiKey);
        body.append('timestamp', s.timestamp);
        body.append('folder', s.folder);
        body.append('signature', s.signature);
        const res = await fetch(`https://api.cloudinary.com/v1_1/${s.cloud}/image/upload`, { method: 'POST', body });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(`Cloudinary said: ${data.error?.message || res.status}`);
        setForm((f) => ({ ...f, photos: [...f.photos, data.secure_url] }));
      }
    } catch (e) {
      setError(`Photo did not upload. ${e.message}`);
    }
    setUploading(false);
  }

  function paste(e) {
    const images = [...e.clipboardData.files].filter((f) => f.type.startsWith('image/'));
    if (images.length) { e.preventDefault(); upload(images); }
  }

  const chips = (label, items) => (
    <>
      <div className="muted" style={{ margin: '8px 0 4px' }}>{label}</div>
      <div className="wrap">
        {items.map((c) => {
          const on = form.categories.includes(c);
          return (
            <button type="button" key={c} className={on ? '' : 'quiet'} aria-pressed={on}
              onClick={() => set('categories', on ? form.categories.filter((x) => x !== c) : [...form.categories, c])}>{c}</button>
          );
        })}
      </div>
    </>
  );

  const field = (key, label, rows, extra) => (
    <>
      <label htmlFor={key}>{label}</label>
      {rows
        ? <textarea id={key} rows={rows} value={form[key]} onChange={(e) => set(key, e.target.value)} />
        : <input id={key} value={form[key]} onChange={(e) => set(key, e.target.value)} {...extra} />}
    </>
  );

  return (
    <form onPaste={paste} onSubmit={(e) => {
      e.preventDefault();
      startSaving(async () => {
        const res = await saveRecipe(recipe?.id || null, form);
        if (res?.error) setError(res.error);
      });
    }}>
      {field('title', 'Recipe name')}
      {field('sourceUrl', 'Link (Instagram, TikTok, website)', 0, { inputMode: 'url', placeholder: 'https://' })}
      <label htmlFor="photos">Photos and screenshots</label>
      <input id="photos" type="file" accept="image/*" multiple
        disabled={uploading || form.photos.length >= MAX_PHOTOS}
        onChange={(e) => { upload(e.target.files); e.target.value = ''; }} />
      {uploading && <p role="status">Uploading…</p>}
      {error && <p className="error" role="alert">{error}</p>}
      <div className="wrap" style={{ marginTop: 8 }}>
        {form.photos.map((url) => (
          <div key={url}>
            <img className="thumb" src={url} alt="Recipe photo" />
            <button type="button" className="quiet" onClick={() => set('photos', form.photos.filter((p) => p !== url))}>Remove</button>
          </div>
        ))}
      </div>
      <label>Categories</label>
      {chips('Meal', MEALS)}
      {chips('Cuisine', CUISINES)}
      {field('ingredients', 'Ingredients (one per line)', 8)}
      {field('steps', 'Method', 10)}
      {error && <p className="error" role="alert">{error}</p>}
      <p><button disabled={saving || uploading}>{saving ? 'Saving…' : 'Save recipe'}</button></p>
    </form>
  );
}
