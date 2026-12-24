import { Link } from 'react-router-dom';
import { Inbox } from 'lucide-react';

export default function EmptyState({ title, text, actionLabel, to }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-panel/40 px-6 py-16 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/5 text-muted">
        <Inbox size={22} />
      </span>
      <h3 className="mt-4 font-display text-xl font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted">{text}</p>
      {actionLabel && to && (
        <Link to={to} className="btn-ghost mt-6">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}