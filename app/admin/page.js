import LoginForm from '@/components/LoginForm';
import { adminLogin, setUserStatus } from '@/app/actions';
import { isAdmin } from '@/lib/auth';
import { db } from '@/lib/db';

export default async function Admin() {
  if (!(await isAdmin())) {
    return (<><h1>Admin</h1><LoginForm action={adminLogin} label="Password" name="password" type="password" /></>);
  }
  const users = (await db().collection('users').get()).docs.map((d) => ({ id: d.id, ...d.data() }));
  return (
    <>
      <h1>Family members</h1>
      {users.map((u) => (
        <div key={u.id} className="pre" style={{ marginTop: 12 }}>
          <strong>{u.name}</strong> <span className="muted">{u.status === 'pending' ? 'waiting' : u.status}</span>
          <div className="wrap">
            {u.status !== 'approved' && <form action={setUserStatus.bind(null, u.id, 'approved')}><button>Approve</button></form>}
            {u.status !== 'removed' && <form action={setUserStatus.bind(null, u.id, 'removed')}><button className="quiet">Remove</button></form>}
          </div>
        </div>
      ))}
      {!users.length && <p>No names yet.</p>}
    </>
  );
}
