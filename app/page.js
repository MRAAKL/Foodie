import Browser from '@/components/Browser';
import { listRecipes } from '@/lib/recipes';

export const dynamic = 'force-dynamic';

export default async function Home() {
  return (
    <>
      <h1>Foodie</h1>
      <div className="muted">What shall we cook today?</div>
      <Browser recipes={await listRecipes()} />
    </>
  );
}
