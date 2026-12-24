import { useState } from 'react';
import { API } from '../lib/api.js';
import { formatCount } from '../lib/format.js';

export default function LikeButton({ memeId, likes = 0, compact = false }) {
  const [count, setCount] = useState(likes);
  const [busy, setBusy] = useState(false);

  async function handleClick(event) {
    event.preventDefault();
    event.stopPropagation();
    if (busy) return;
    setBusy(true);
    const previous = count;
    setCount(previous + 1);
    try {
      const { data } = await API.memes.like(memeId);
      setCount(data.likes);
    } catch {
      setCount(previous);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      aria-label={`Like this meme (${formatCount(count)} likes)`}
      className={`inline-flex items-center gap-1.5 rounded-full border border-line bg-ink/60 px-2.5 py-1 font-mono text-[10px] text-bone/80 backdrop-blur transition-colors hover:border-lime/60 hover:text-lime disabled:opacity-60 ${
        compact ? 'px-2 py-1' : 'px-3 py-1.5'
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1.1-1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0 0-7.8z" />
      </svg>
      {formatCount(count)}
    </button>
  );
}