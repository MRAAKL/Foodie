'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { v2 as cloudinary } from 'cloudinary';
import { db } from '@/lib/db';
import { ALL_CATEGORIES, MAX_PHOTOS } from '@/lib/categories';
import { userId, signIn, signOut, currentUser, adminSignIn, isAdmin } from '@/lib/auth';

export async function login(_prev, form) {
  const name = String(form.get('name') || '').trim().replace(/\s+/g, ' ');
  if (!/^[\p{L}\p{N} '-]{2,30}$/u.test(name)) return { message: 'Use 2 to 30 letters or numbers.' };
  const id = userId(name);
  const users = db().collection('users');
  const snap = await users.doc(id).get();
  if (!snap.exists) {
    const waiting = await users.where('status', '==', 'pending').get();
    if (waiting.size >= 20) return { message: 'Too many names are waiting. Please try later.' };
    await users.doc(id).set({ name, status: 'pending', createdAt: Date.now() });
  }
  if (!snap.exists || snap.data().status !== 'approved') {
    return { message: 'Waiting for approval. Try again once you have been approved.' };
  }
  await signIn(id);
  redirect('/mine');
}

export async function logout() {
  await signOut();
  redirect('/');
}

const cloudName = () => cloudinary.config().cloud_name;

export async function signUpload() {
  if (!(await currentUser())) return null;
  const { api_key, api_secret } = cloudinary.config();
  const params = { folder: 'foodie', timestamp: Math.floor(Date.now() / 1000) };
  return {
    ...params, apiKey: api_key, cloud: cloudName(),
    signature: cloudinary.utils.api_sign_request(params, api_secret),
  };
}

const text = (v, max) => String(v || '').trim().slice(0, max);

export async function saveRecipe(id, input) {
  const user = await currentUser();
  if (!user) return { error: 'Please open your profile again.' };
  const recipe = {
    title: text(input.title, 120),
    ingredients: text(input.ingredients, 5000),
    steps: text(input.steps, 10000),
    sourceUrl: text(input.sourceUrl, 500),
    categories: ALL_CATEGORIES.filter((c) => input.categories?.includes(c)),
    photos: (input.photos || [])
      .filter((u) => typeof u === 'string' && u.startsWith(`https://res.cloudinary.com/${cloudName()}/`))
      .slice(0, MAX_PHOTOS),
    updatedAt: Date.now(),
  };
  if (!recipe.title) return { error: 'Give the recipe a name.' };
  if (recipe.sourceUrl && !/^https?:\/\//i.test(recipe.sourceUrl)) {
    return { error: 'The link must start with http:// or https://' };
  }
  const col = db().collection('recipes');
  const ref = id ? col.doc(id) : col.doc();
  if (id) {
    const old = await ref.get();
    if (!old.exists || old.data().ownerId !== user.id || old.data().deleted) {
      return { error: 'Only the owner can edit this recipe.' };
    }
    await ref.collection('history').add(old.data());
    await ref.update(recipe);
  } else {
    await ref.set({ ...recipe, ownerId: user.id, deleted: false, createdAt: Date.now() });
  }
  revalidatePath('/', 'layout');
  redirect(`/recipe/${ref.id}`);
}

export async function deleteRecipe(id) {
  const user = await currentUser();
  const ref = db().collection('recipes').doc(id);
  const snap = await ref.get();
  if (!user || !snap.exists || snap.data().ownerId !== user.id) return;
  await ref.update({ deleted: true, deletedAt: Date.now() });
  revalidatePath('/', 'layout');
  redirect('/mine');
}

export async function adminLogin(_prev, form) {
  if (!(await adminSignIn(String(form.get('password') || '')))) {
    await new Promise((r) => setTimeout(r, 2000));
    return { message: 'Wrong password.' };
  }
  redirect('/admin');
}

export async function setUserStatus(id, status) {
  if (!(await isAdmin()) || !['approved', 'removed'].includes(status)) return;
  await db().collection('users').doc(id).update({ status });
  revalidatePath('/admin');
}
