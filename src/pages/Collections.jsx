import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import CollectionCard from '../components/CollectionCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { CardSkeleton } from '../components/Skeleton.jsx';
import { useData } from '../hooks/useData.js';
import { API } from '../lib/api.js';

export default function Collections() {
  const { data, loading, error } = useData('collections-page', () =>
    API.collections.list().then((res) => res.data.items)
  );

  return (
    <div className="wrap py-10 sm:py-14">
      <header className="max-w-2xl">
        <p className="kicker">
          <span className="text-lime">04</span>
          <span className="mx-2 text-muted/50">/</span>
          Collections
        </p>
        <h1 className="mt-3 font-display text-4xl font-black leading-[0.95] tracking-tight sm:text-6xl">
          Curated groups of collective memory.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-bone/60 sm:text-base">
          A collection is a playlist for the eyes: a moment, a year, or a very specific kind of laugh.
        </p>
      </header>

      <div className="mt-8">
        {loading ? (
          <CardSkeleton count={8} />
        ) : error ? (
          <EmptyState title="Could not load collections" text={error.message || 'Try again shortly.'} />
        ) : data?.length ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.map((collection, index) => (
              <CollectionCard key={collection.id} collection={collection} index={index} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No collections yet"
            text="Collections appear once curators group memes together."
            actionLabel="Browse memes"
            to="/explore"
          />
        )}
      </div>

      <section className="mt-14 rounded-3xl border border-line bg-panel/60 p-6 sm:p-10">
        <h2 className="font-display text-2xl font-bold">Why collections?</h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-bone/60">
          Memes work best in context. Collections group the memes that belong to the same moment, so the
          archive feels like a scrapbook instead of a pile of files.
        </p>
      </section>
    </div>
  );
}