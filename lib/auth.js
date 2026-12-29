import 'server-only';
import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { db } from './db';

function sign(value) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error('SESSION_SECRET is not set');
  return crypto.createHmac('sha256', secret).update(value).digest('hex');
}
function same(a, b) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
async function setSigned(key, value, days) {
  (await cookies()).set(key, `${encodeURIComponent(value)}.${sign(key + value)}`, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production',
    maxAge: days * 86400, path: '/',
  });
}
async function readSigned(key) {
  const raw = (await cookies()).get(key)?.value;
  if (!raw) return null;
  const i = raw.lastIndexOf('.');
  const value = decodeURIComponent(raw.slice(0, i));
  return same(raw.slice(i + 1), sign(key + value)) ? value : null;
}

export const userId = (name) => name.trim().replace(/\s+/g, ' ').toLowerCase();

export const signIn = (id) => setSigned('user', id, 365);
export async function signOut() { (await cookies()).delete('user'); }

// Returns the signed-in, approved user, or null.
export async function currentUser() {
  const id = await readSigned('user');
  if (!id) return null;
  const snap = await db().collection('users').doc(id).get();
  return snap.exists && snap.data().status === 'approved' ? { id, name: snap.data().name } : null;
}

const adminKey = () => sign('admin:' + process.env.ADMIN_PASSWORD);
export async function adminSignIn(password) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real || !same(sign(password), sign(real))) return false;
  await setSigned('admin', adminKey(), 1);
  return true;
}
export async function isAdmin() {
  const v = await readSigned('admin');
  return !!v && !!process.env.ADMIN_PASSWORD && v === adminKey();
}
