import Browser from '@/components/Browser';
import LoginForm from '@/components/LoginForm';
import { login, logout } from '@/app/actions';
import { currentUser } from '@/lib/auth';
import { listRecipes } from '@/lib/recipes';

export default async function Mine() {
  const user = await currentUser();
  if (!user) {
    return (
      <>
        <h1>My Recipes</h1>
        <LoginForm action={login} label="Your name" name="name" />
      </>
    );
  }
  return (
    <>
      <h1>{user.name}&apos;s recipes</h1>
      <form action={logout}><button className="quiet">Log out</button></form>
      <Browser recipes={await listRecipes(user.id)} />
    </>
  );
}
