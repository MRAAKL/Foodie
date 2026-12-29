import Link from 'next/link';
import './globals.css';

export const metadata = { title: 'Foodie', description: 'Our family recipes', appleWebApp: { title: 'Foodie' } };

export default function Layout({ children }) {
  return (
    <html lang="en">
      <head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;800&display=swap" /></head>
      <body>
        <main>{children}</main>
        <nav>
          <Link href="/">All Recipes</Link>
          <Link href="/add" className="add">+ Add</Link>
          <Link href="/mine">My Recipes</Link>
        </nav>
      </body>
    </html>
  );
}
