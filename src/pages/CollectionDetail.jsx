import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { API } from '../lib/api.js';
import { useData } from '../hooks/useData.js';
import MemeCard from '../components/MemeCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { CardSkeleton } from '../components/Skeleton.jsx';

export default function CollectionDetail() {
  const { id } = useParams();
  const { data, loading, error } = useData(`collection-${id}`, () =>
    API.collections.get(id).then((res) => res.data)
  );

  return (
    <div className="wrap py-10 sm:py-14">
      <Link to="/collections" className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted transition-colors hover:text-lime">
        <ArrowLeft size={14} /> All collections
      </Link>

      {loading ? (
        <div className="mt-8">
          <CardSkeleton count={6} />
        </div>
      ) : error || !data ? (
        <div className="mt-8">
          <EmptyState title="Collection not found" text={error?.message || 'It may have been removed.'} />
        </div>
      ) : (
        <>
          <header className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <p className="kicker">Collection</p>
              <h1 className="mt-3 font-display text-4xl font-black leading-[0.95] tracking-tight sm:text-6xl">
                {data.title}
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-bone/60 sm:text-base">
                {data.description}
              </p>
            </div>
            <div className="aspect-[16/10] overflow-hidden rounded-2xl border border-line bg-panel2">
              {data.coverImage ? (
                <img src={data.coverImage} alt={data.title} className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full w-full place-items-center bg-gradient-to-br from-lime/20 via-panel2 to-panel">
                  <span className="font-display text-6xl font-black text-white/10">UL</span>
                </div>
              )}
            </div>
          </header>

          <div className="mt-10 flex items-center justify-between gap-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              {data.memes?.length ?? 0} memes in this collection
            </p>
          </div>

          {data.memes?.length ? (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {data.memes.map((meme) => (
                <MemeCard key={meme.id} meme={meme} />
              ))}
            </div>
          ) : (
            <div className="mt-6">
              <EmptyState title="This collection is empty" text="Curators have not added memes to it yet." />
            </div>
          )}
        </>
      )}
    </div>
  );
}