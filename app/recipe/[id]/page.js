import Link from 'next/link';
import { notFound } from 'next/navigation';
import { deleteRecipe } from '@/app/actions';
import { currentUser } from '@/lib/auth';
import { getRecipe } from '@/lib/recipes';

export default async function Recipe({ params }) {
  const { id } = await params;
  const r = await getRecipe(id, await currentUser());
  if (!r) notFound();
  return (
    <>
      <h1>{r.title}</h1>
      <div className="muted">{r.categories.join(' · ')}</div>
      {r.photos.map((p) => <img key={p} className="photo" src={p} alt={r.title} />)}
      {r.sourceUrl && <p><a href={r.sourceUrl} target="_blank" rel="noreferrer">Open original post</a></p>}
      {r.ingredients && <><h2>Ingredients</h2><div className="pre">{r.ingredients}</div></>}
      {r.steps && <><h2>Method</h2><div className="pre">{r.steps}</div></>}
      {r.mine && (
        <>
          <p><Link className="btn" href={`/recipe/${r.id}/edit`}>Edit</Link></p>
          <details>
            <summary>Delete recipe</summary>
            <form action={deleteRecipe.bind(null, r.id)}><p><button className="quiet">Yes, delete it</button></p></form>
          </details>
        </>
      )}
    </>
  );
}
