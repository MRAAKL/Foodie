import 'server-only';
import { db } from './db';

// Owner ids never leave the server: a name is what opens a profile.
const publicView = (doc) => {
  const d = doc.data();
  return {
    id: doc.id, title: d.title, ingredients: d.ingredients, steps: d.steps,
    sourceUrl: d.sourceUrl, categories: d.categories, photos: d.photos,
  };
};

export async function listRecipes(ownerId) {
  const snap = await db().collection('recipes').where('deleted', '==', false).get();
  return snap.docs
    .filter((d) => !ownerId || d.data().ownerId === ownerId)
    .sort((a, b) => b.data().createdAt - a.data().createdAt)
    .map(publicView);
}

export async function getRecipe(id, user) {
  const doc = await db().collection('recipes').doc(id).get();
  if (!doc.exists || doc.data().deleted) return null;
  return { ...publicView(doc), mine: !!user && doc.data().ownerId === user.id };
}
