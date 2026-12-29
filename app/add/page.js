import { redirect } from 'next/navigation';
import RecipeForm from '@/components/RecipeForm';
import { currentUser } from '@/lib/auth';

export default async function Add() {
  if (!(await currentUser())) redirect('/mine');
  return (<><h1>Add a recipe</h1><RecipeForm /></>);
}
