import { Link } from 'react-router-dom';
import { formatCount } from '../lib/format.js';

export default function CategoryCard({ category, index = 0 }) {
  return (
    <Link
      to={`/explore?category=${encodeURIComponent(category.slug)}`}
      className="group relative overflow-hidden rounded-2xl border border-line bg-panel p-4 transition-all duration-300 hover:-translate-y-1 hover:border-lime/40 hover:bg-panel2"
    >
      <div className="flex items-start justify-between">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-lime/10 font-mono text-xs text-lime">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
          {formatCount(category.count)}
        </span>
      </div>
      <h3 className="mt-6 font-display text-lg font-semibold leading-tight">{category.name}</h3>
      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
        {category.description || 'Memes in this corner of the archive.'}
      </p>
      <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-lime opacity-70 transition-opacity group-hover:opacity-100">
        Open <span aria-hidden>→</span>
      </span>
    </Link>
  );
}