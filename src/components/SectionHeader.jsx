import { Link } from 'react-router-dom';

export default function SectionHeader({ index, title, subtitle, to, toLabel }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
      <div className="min-w-0">
        <p className="kicker">
          <span className="text-lime">{index}</span>
          <span className="mx-2 text-muted/50">/</span>
          {subtitle}
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl">{title}</h2>
      </div>
      {to && (
        <Link to={to} className="link-arrow shrink-0 hidden sm:inline-flex">
          {toLabel}
          <span aria-hidden>→</span>
        </Link>
      )}
    </div>
  );
}