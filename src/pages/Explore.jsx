import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { API } from '../lib/api.js';
import { useData } from '../hooks/useData.js';
import MemeCard from '../components/MemeCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { CardSkeleton } from '../components/Skeleton.jsx';
import { formatCount } from '../lib/format.js';

const SORTS = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'mostViewed', label: 'Most viewed' },
  { value: 'mostLiked', label: 'Most liked' },
];

function Select({ label, value, onChange, children }) {
  return (
    <label className="block">
      <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 w-full appearance-none rounded-xl border border-line bg-panel2 px-3 py-2.5 text-sm text-bone outline-none transition-colors focus:border-lime/60"
      >
        {children}
      </select>
    </label>
  );
}

export default function Explore() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') ?? '';
  const category = searchParams.get('category') ?? '';
  const sort = searchParams.get('sort') ?? 'newest';
  const page = Number(searchParams.get('page') ?? 1);
  const dateFrom = searchParams.get('dateFrom') ?? '';
  const dateTo = searchParams.get('dateTo') ?? '';

  const [input, setInput] = useState(q);

  useEffect(() => {
    setInput(q);
  }, [q]);

  useEffect(() => {
    if (input === q) return;
    const timer = setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      if (input.trim()) next.set('q', input.trim());
      else next.delete('q');
      next.delete('page');
      setSearchParams(next, { replace: true });
    }, 350);
    return () => clearTimeout(timer);
  }, [input]);

  const update = (patch) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    next.delete('page');
    setSearchParams(next);
  };

  const dep = [q, category, sort, page, dateFrom, dateTo].join('|');
  const { data, loading, error } = useData(dep, () =>
    API.memes.list({ q, category, sort, page, limit: 24, dateFrom, dateTo }).then((res) => res.data)
  );
  const { data: categories } = useData('explore-categories', () =>
    API.categories.list().then((res) => res.data.items)
  );

  const hasFilters = Boolean(q || category || dateFrom || dateTo);

  return (
    <div className="wrap py-10 sm:py-14">
      <header className="max-w-2xl">
        <p className="kicker">
          <span className="text-lime">02</span>
          <span className="mx-2 text-muted/50">/</span>
          Explore
        </p>
        <h1 className="mt-3 font-display text-4xl font-black leading-[0.95] tracking-tight sm:text-6xl">
          Find the meme you forgot.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-bone/60 sm:text-base">
          Search by title, description, or tag. Filter by category and upload date, then sort the pile.
        </p>
      </header>

      <div className="mt-8 rounded-2xl border border-line bg-panel/60 p-3 sm:p-4">
        <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr_1fr]">
          <label className="block">
            <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">Search</span>
            <div className="relative mt-1">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Try “lamplighter”, “ferry”, “school”"
                className="w-full rounded-xl border border-line bg-ink px-9 py-2.5 text-sm text-bone outline-none transition-colors placeholder:text-muted/60 focus:border-lime/60"
                aria-label="Search memes"
              />
              {input && (
                <button
                  type="button"
                  onClick={() => setInput('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-bone"
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </label>

          <Select label="Category" value={category} onChange={(value) => update({ category: value })}>
            <option value="">All categories</option>
            {(categories ?? []).map((item) => (
              <option key={item.id} value={item.slug}>
                {item.name}
              </option>
            ))}
          </Select>

          <Select label="Sort by" value={sort} onChange={(value) => update({ sort: value })}>
            {SORTS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <label className="block">
            <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">Uploaded from</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(event) => update({ dateFrom: event.target.value })}
              className="mt-1 w-full rounded-xl border border-line bg-panel2 px-3 py-2 text-sm text-bone outline-none focus:border-lime/60"
            />
          </label>
          <label className="block">
            <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">Uploaded to</span>
            <input
              type="date"
              value={dateTo}
              onChange={(event) => update({ dateTo: event.target.value })}
              className="mt-1 w-full rounded-xl border border-line bg-panel2 px-3 py-2 text-sm text-bone outline-none focus:border-lime/60"
            />
          </label>
          <div className="flex items-end">
            <button
              type="button"
              onClick={() => setSearchParams({ sort })}
              disabled={!hasFilters}
              className="btn-ghost h-[42px] w-full sm:w-auto"
            >
              Clear filters
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
          {loading ? 'Loading…' : `${formatCount(data?.total ?? 0)} memes`}
          {hasFilters && ' · filtered'}
        </p>
        <p className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-muted sm:block">
          Page {page} of {data?.pages ?? 1}
        </p>
      </div>

      <div className="mt-4">
        {loading ? (
          <CardSkeleton count={8} />
        ) : error ? (
          <EmptyState
            title="The archive could not be loaded"
            text={error.message || 'Something went wrong while fetching memes.'}
          />
        ) : data?.items?.length ? (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {data.items.map((meme) => (
                <MemeCard key={meme.id} meme={meme} />
              ))}
            </div>
            {page < data.pages && (
              <div className="mt-10 flex justify-center">
                <button
                  type="button"
                  onClick={() => update({ page: page + 1 })}
                  className="btn-ghost"
                >
                  Load more memes
                </button>
              </div>
            )}
          </>
        ) : (
          <EmptyState
            title="No memes match that search"
            text={
              hasFilters
                ? 'Try a broader keyword, another category, or clear the filters to see the whole archive.'
                : 'The archive is empty for now. Check back once the first memes are uploaded.'
            }
            actionLabel="Clear filters"
            to="/explore"
          />
        )}
      </div>
    </div>
  );
}