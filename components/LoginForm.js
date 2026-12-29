'use client';
import { useActionState } from 'react';

export default function LoginForm({ action, label, name, type = 'text' }) {
  const [state, submit, busy] = useActionState(action, null);
  return (
    <form action={submit}>
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} required />
      <p><button disabled={busy}>Continue</button></p>
      {state?.message && <p role="status">{state.message}</p>}
    </form>
  );
}
