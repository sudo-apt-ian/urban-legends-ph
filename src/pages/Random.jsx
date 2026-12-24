import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Dice5 } from 'lucide-react';
import { API } from '../lib/api.js';
import { useData } from '../hooks/useData.js';
import LikeButton from '../components/LikeButton.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Skeleton from '../components/Skeleton.jsx';
import { formatCount, formatDate } from '../lib/format.js';

export default function Random() {
  const [reload, setReload] = useState(0);
  const { data: meme, loading, error } = useData(`random-${reload}`, () =>
    API.memes.random().then((res) => res.data)
  );

  return (
    <div className="wrap py-10 sm:py-14">
      <header className="max-w-2xl">
        <p className="kicker">
          <span className="text-lime">05</span>
          <span className="mx-2 text-muted/50">/</span>
          Random meme
        </p>
        <h1 className="mt-3 font-display text-4xl font-black leading-[0.95] tracking-tight sm:text-6xl">
          No search. Just a hit.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-bone/60 sm:text-base">
          Every pull is a surprise. Some are funny, some are oddly familiar, and a few might be exactly
          what you needed.
        </p>
      </header>

      <div className="mt-8">
        {loading ? (
          <div className="overflow-hidden rounded-3xl border border-line bg-panel2">
            <Skeleton className="aspect-[16/9] rounded-none" />
          </div>
        ) : error || !meme ? (
          <EmptyState
            title="No meme to draw yet"
            text="Once the archive has published memes, the random picker will be ready."
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
            <div className="relative overflow-hidden rounded-3xl border border-line bg-panel2">
              <img src={meme.imageUrl} alt={meme.title} className="max-h-[70vh] w-full object-contain" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="chip">{meme.category?.name ?? 'Meme'}</span>
                  {meme.year && <span className="chip">{meme.year}</span>}
                </div>
                <h2 className="mt-2 font-display text-2xl font-bold leading-tight sm:text-3xl">{meme.title}</h2>
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-panel/60 p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">This is a random pick</p>
              <p className="mt-3 text-sm leading-relaxed text-bone/70">
                {meme.description || 'No description yet — the joke speaks for itself.'}
              </p>

              <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                <div>
                  <dt>Views</dt>
                  <dd className="mt-1 text-bone">{formatCount(meme.views)}</dd>
                </div>
                <div>
                  <dt>Likes</dt>
                  <dd className="mt-1 text-bone">{formatCount(meme.likes)}</dd>
                </div>
                <div>
                  <dt>Uploaded</dt>
                  <dd className="mt-1 text-bone">{formatDate(meme.createdAt)}</dd>
                </div>
                <div>
                  <dt>Source</dt>
                  <dd className="mt-1 text-bone">{meme.source || 'Unknown'}</dd>
                </div>
              </dl>

              <div className="mt-5 flex flex-wrap gap-2">
                <LikeButton memeId={meme.id} likes={meme.likes} />
                <Link to={`/meme/${meme.id}`} className="btn-ghost">
                  Open page
                </Link>
              </div>

              <button type="button" onClick={() => setReload((value) => value + 1)} className="btn-lime mt-4 w-full">
                <Dice5 size={16} /> Another random meme
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}