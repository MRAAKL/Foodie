'use client';
import Link from 'next/link';
import { useState } from 'react';
import { MEALS, CUISINES } from '@/lib/categories';

export default function Browser({ recipes }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const q = query.trim().toLowerCase();
  const shown = recipes.filter((r) =>
    (category === 'All' || r.categories.includes(category)) &&
    (!q || `${r.title} ${r.ingredients}`.toLowerCase().includes(q)));

  const row = (label, items) => (
    <>
      <div className="muted" style={{ margin: '10px 0 4px' }}>{label}</div>
      <div className="row">
        {items.map((c) => (
          <button key={c} className={c === category ? '' : 'quiet'} aria-pressed={c === category}
            onClick={() => setCategory(c)}>{c}</button>
        ))}
      </div>
    </>
  );

  return (
    <>
      <input aria-label="Search recipes" placeholder="Search name or ingredient" value={query}
        onChange={(e) => setQuery(e.target.value)} style={{ marginTop: 16 }} />
      {row('Meal', ['All', ...MEALS])}
      {row('Cuisine', CUISINES)}
      <div className="grid">
        {shown.map((r) => (
          <Link key={r.id} href={`/recipe/${r.id}`} className="card">
            {r.photos[0] ? <img src={r.photos[0]} alt="" /> : <span className="blank" />}
            <div><strong>{r.title}</strong><div className="muted" style={{ padding: 0 }}>{r.categories.join(' · ')}</div></div>
          </Link>
        ))}
      </div>
      {!shown.length && <p className="muted">No recipes here yet.</p>}
    </>
  );
}
