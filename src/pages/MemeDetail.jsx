import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Link2, Share2, Trash2 } from 'lucide-react';
import { API } from '../lib/api.js';
import { useData } from '../hooks/useData.js';
import LikeButton from '../components/LikeButton.jsx';
import MemeCard from '../components/MemeCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { CardSkeleton } from '../components/Skeleton.jsx';
import { formatCount, formatDate } from '../lib/format.js';

export default function MemeDetail() {
  const { id } = useParams();
  const { data: meme, loading, error } = useData(`meme-${id}`, () =>
    API.memes.get(id).then((res) => res.data)
  );
  const [likes, setLikes] = useState(0);
  const [copied, setCopied] = useState(false);
  const viewed = useRef(false);

  useEffect(() => {
    if (!meme || viewed.current) return;
    viewed.current = true;
    API.memes.view(meme.id).catch(() => {});
  }, [meme]);

  useEffect(() => {
    if (meme) setLikes(meme.likes ?? 0);
  }, [meme?.id]);

  const { data: related } = useData(
    `related-${meme?.category?.slug}-${meme?.id}`,
    () =>
      meme?.category?.slug
        ? API.memes.list({ category: meme.category.slug, sort: 'newest', limit: 6 }).then((res) =>
            res.data.items.filter((item) => item.id !== meme.id)
          )
        : Promise.resolve([])
  );

  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy this link to share:', window.location.href);
    }
  }

  if (loading) {
    return (
      <div className="wrap py-10">
        <CardSkeleton count={2} />
      </div>
    );
  }

  if (error || !meme) {
    return (
      <div className="wrap py-16">
        <EmptyState
          title="Meme not found"
          text={error?.message || 'It may have been deleted or the link is wrong.'}
          actionLabel="Back to explore"
          to="/explore"
        />
      </div>
    );
  }

  return (
    <div className="wrap py-10 sm:py-14">
      <Link to="/explore" className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted transition-colors hover:text-lime">
        <ArrowLeft size={14} /> Back to archive
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <div className="overflow-hidden rounded-3xl border border-line bg-panel2">
          <img src={meme.imageUrl} alt={meme.title} className="max-h-[80vh] w-full object-contain" />
        </div>

        <div className="lg:sticky lg:top-24">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/explore?category=${encodeURIComponent(meme.category?.slug ?? '')}`}
              className="chip"
            >
              {meme.category?.name ?? 'Uncategorized'}
            </Link>
            {meme.year && <span className="chip">{meme.year}</span>}
          </div>

          <h1 className="mt-4 font-display text-3xl font-black leading-[1] tracking-tight sm:text-5xl">
            {meme.title}
          </h1>

          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-bone/70 sm:text-base">
            {meme.description || 'No description yet. The archive is still listening for the full story.'}
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-line py-4 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            <div>
              <dt>Views</dt>
              <dd className="mt-1 text-bone">{formatCount(meme.views)}</dd>
            </div>
            <div>
              <dt>Likes</dt>
              <dd className="mt-1 text-bone">{formatCount(likes)}</dd>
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

          <div className="mt-4 flex flex-wrap gap-2">
            {meme.tags?.map((tag) => (
              <span key={tag} className="rounded-full border border-line px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                {tag}
              </span>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <LikeButton memeId={meme.id} likes={likes} />
            <button type="button" onClick={share} className="btn-ghost">
              {copied ? <Link2 size={16} /> : <Share2 size={16} />}
              {copied ? 'Link copied' : 'Share'}
            </button>
            <a href={meme.imageUrl} download={`${meme.title.replace(/[^\w-]+/g, '-')}.jpg`} className="btn-ghost">
              <Download size={16} /> Download
            </a>
          </div>
        </div>
      </div>

      {related?.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold">Related memes</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
            {related.map((item) => (
              <MemeCard key={item.id} meme={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}