import { notFound } from 'next/navigation';
import RecipeForm from '@/components/RecipeForm';
import { currentUser } from '@/lib/auth';
import { getRecipe } from '@/lib/recipes';

export default async function Edit({ params }) {
  const { id } = await params;
  const recipe = await getRecipe(id, await currentUser());
  if (!recipe?.mine) notFound();
  return (<><h1>Edit recipe</h1><RecipeForm recipe={recipe} /></>);
}
