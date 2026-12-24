import { Link } from 'react-router-dom';
import { Layers } from 'lucide-react';
import CategoryCard from '../components/CategoryCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { CardSkeleton } from '../components/Skeleton.jsx';
import { useData } from '../hooks/useData.js';
import { API } from '../lib/api.js';

export default function Categories() {
  const { data: categories, loading, error } = useData('categories-page', () =>
    API.categories.list().then((res) => res.data.items)
  );

  return (
    <div className="wrap py-10 sm:py-14">
      <header className="max-w-2xl">
        <p className="kicker">
          <span className="text-lime">03</span>
          <span className="mx-2 text-muted/50">/</span>
          Categories
        </p>
        <h1 className="mt-3 font-display text-4xl font-black leading-[0.95] tracking-tight sm:text-6xl">
          Eight corners of the internet.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-bone/60 sm:text-base">
          Browse the archive by the kind of joke you remember — not just the year it showed up.
        </p>
      </header>

      <div className="mt-8">
        {loading ? (
          <CardSkeleton count={8} />
        ) : error ? (
          <EmptyState title="Could not load categories" text={error.message || 'Try again shortly.'} />
        ) : categories?.length ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category, index) => (
              <CategoryCard key={category.id} category={category} index={index} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No categories yet"
            text="Categories appear once the first memes are uploaded."
            actionLabel="Explore empty archive"
            to="/explore"
          />
        )}
      </div>

      <section className="mt-14 rounded-3xl border border-line bg-panel/60 p-6 sm:p-10">
        <h2 className="flex items-center gap-2 font-display text-2xl font-bold">
          <Layers size={20} className="text-lime" />
          A note on the categories
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-bone/60">
          Categories are a curatorial tool, not a taxonomy. A meme about school can also be a relatable
          meme, so some overlap is normal — the archive keeps the joke first and the label second.
        </p>
      </section>
    </div>
  );
}