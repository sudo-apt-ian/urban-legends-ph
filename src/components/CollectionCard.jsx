import { Link } from 'react-router-dom';
import { FolderOpen } from 'lucide-react';
import { formatCount } from '../lib/format.js';

export default function CollectionCard({ collection, index = 0 }) {
  return (
    <Link to={`/collections/${collection.id}`} className="group block">
      <div className="relative overflow-hidden rounded-2xl border border-line bg-panel">
        <div className="aspect-[16/10] overflow-hidden">
          {collection.coverImage ? (
            <img
              src={collection.coverImage}
              alt={collection.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-lime/20 via-panel2 to-panel">
              <FolderOpen size={36} className="text-lime/70" />
            </div>
          )}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4">
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-lime">
            {formatCount(collection.count)} memes
          </p>
          <h2 className="mt-1 font-display text-xl font-bold leading-tight">{collection.title}</h2>
        </div>
      </div>
      <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted">{collection.description}</p>
      <span className="mt-2 inline-flex text-xs font-medium text-bone/70 transition-colors group-hover:text-lime">
        Open collection <span aria-hidden>→</span>
      </span>
    </Link>
  );
}