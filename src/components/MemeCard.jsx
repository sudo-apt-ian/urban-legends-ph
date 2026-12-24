import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, Heart } from 'lucide-react';
import { formatCount, formatDate } from '../lib/format.js';

const MotionLink = motion(Link);

export default function MemeCard({ meme, eager = false }) {
  return (
    <MotionLink
      to={`/meme/${meme.id}`}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
      className="group block"
    >
      <div className="relative overflow-hidden rounded-2xl border border-line bg-panel">
        <div className="aspect-[4/5] overflow-hidden bg-panel2">
          <img
            src={meme.imageUrl}
            alt={meme.title}
            loading={eager ? 'eager' : 'lazy'}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <div className="absolute inset-x-0 bottom-0 translate-y-2 p-4 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <p className="line-clamp-2 font-display text-lg font-semibold leading-tight">{meme.title}</p>
          <div className="mt-2 flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-lime">
              {meme.category?.name ?? 'Uncategorized'}
            </span>
            <span className="flex items-center gap-2 font-mono text-[10px] text-bone/70">
              <span className="inline-flex items-center gap-1">
                <Heart size={12} />
                {formatCount(meme.likes)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Eye size={12} />
                {formatCount(meme.views)}
              </span>
            </span>
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-bone/90 group-hover:text-lime">{meme.title}</h3>
          <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            {meme.category?.name ?? 'Uncategorized'} · {meme.year ?? formatDate(meme.createdAt)}
          </p>
        </div>
      </div>
    </MotionLink>
  );
}