import { Link } from 'react-router-dom';
import { API } from '../lib/api.js';
import { useData } from '../hooks/useData.js';
import MemeCard from '../components/MemeCard.jsx';
import CategoryCard from '../components/CategoryCard.jsx';
import SectionHeader from '../components/SectionHeader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { CardSkeleton } from '../components/Skeleton.jsx';
import { formatCount } from '../lib/format.js';

const MARQUEE_ITEMS = [
  'The Lamplighter of Vale Street',
  'The House That Breathes',
  'The Last Ferry',
  'The Choir Under the Overpass',
  'The Man Who Counted Doors',
  'The Girl Who Answered the Phone',
];

function Hero({ featured, totalMemes }) {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className="pointer-events-none absolute -left-32 -top-40 h-[520px] w-[520px] rounded-full bg-lime/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-24 h-[420px] w-[420px] rounded-full bg-yellow/5 blur-3xl" />

      <div className="wrap relative py-14 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="kicker flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-lime" />
              An archive of Filipino internet culture
            </p>
            <h1 className="mt-6 font-display text-5xl font-black leading-[0.92] tracking-tight text-balance sm:text-6xl lg:text-7xl">
              Bago ang TikTok,
              <br />
              may <span className="text-lime">alamat</span> na tayo sa Internet.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-bone/70 sm:text-lg">
              Classic Filipino memes, viral screenshots, and the jokes that carried a generation — preserved,
              dated, and ready to be rediscovered.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/explore" className="btn-lime">
                Explore the archive
              </Link>
              <Link to="/random" className="btn-ghost">
                Surprise me
              </Link>
            </div>

            <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Memes kept</dt>
                <dd className="mt-1 font-display text-2xl font-bold">{formatCount(totalMemes)}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Curated by hand</dt>
                <dd className="mt-1 font-display text-2xl font-bold">Evergreen</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Since</dt>
                <dd className="mt-1 font-display text-2xl font-bold">The early 2000s</dd>
              </div>
            </dl>
          </div>

          <div className="relative">
            {featured ? (
              <div className="relative overflow-hidden rounded-3xl border border-line bg-panel2 shadow-card">
                <div className="aspect-[4/5]">
                  <img
                    src={featured.imageUrl}
                    alt={featured.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
                <span className="absolute left-4 top-4 rounded-full bg-lime px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-ink">
                  Fresh from the archive
                </span>
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-lime">
                    {featured.category?.name ?? 'Meme'}
                    {featured.year ? ` · ${featured.year}` : ''}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold leading-tight">{featured.title}</h2>
                  {featured.description && (
                    <p className="mt-2 line-clamp-2 text-sm text-bone/70">{featured.description}</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex aspect-[4/5] flex-col justify-between rounded-3xl border border-dashed border-line bg-panel2 p-6">
                <span className="font-display text-7xl font-black text-white/10">UL</span>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">The archive is empty</p>
                  <p className="mt-2 font-display text-2xl font-bold leading-tight">
                    The first meme is waiting to be filed.
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Curators can add images from the admin desk. Public pages will fill in as the archive grows.
                  </p>
                </div>
              </div>
            )}
            <div className="absolute -bottom-4 -left-4 hidden rounded-2xl border border-line bg-ink px-4 py-3 sm:block">
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">Keepers</p>
              <p className="font-display text-lg font-bold">Generation internet</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { data: featured, loading: loadingFeatured } = useData('home-featured', () =>
    API.memes.list({ sort: 'newest', limit: 1 }).then((res) => res.data.items[0] ?? null)
  );
  const { data: nostalgia } = useData('home-nostalgia', () =>
    API.memes.list({ sort: 'mostViewed', limit: 12 }).then((res) => res.data.items)
  );
  const { data: trending } = useData('home-trending', () =>
    API.memes.list({ sort: 'mostLiked', limit: 8 }).then((res) => res.data.items)
  );
  const { data: classics } = useData('home-classics', () =>
    API.memes.list({ sort: 'oldest', limit: 8 }).then((res) => res.data.items)
  );
  const { data: recent } = useData('home-recent', () =>
    API.memes.list({ sort: 'newest', limit: 8 }).then((res) => res.data.items)
  );
  const { data: categories } = useData('home-categories', () => API.categories.list().then((res) => res.data.items));

  const totalMemes =
    (categories ?? []).reduce((sum, category) => sum + (category.count || 0), 0);

  return (
    <>
      <Hero featured={featured} totalMemes={totalMemes} />

      <div className="border-b border-line bg-panel/50 py-4">
        <div className="flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
          <div className="flex w-max animate-marquee items-center gap-8 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, index) => (
              <span key={`${item}-${index}`} className="flex items-center gap-8">
                {item}
                <span className="h-1 w-1 rounded-full bg-lime" />
              </span>
            ))}
          </div>
        </div>
      </div>

      <section className="wrap py-12 sm:py-16">
        <SectionHeader
          index="01"
          title="Your internet nostalgia"
          subtitle="Most saved"
          to="/explore?sort=mostViewed"
          toLabel="See all trending"
        />
        {nostalgia?.length ? (
          <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 no-scrollbar">
            {nostalgia.map((meme) => (
              <div key={meme.id} className="w-[72%] shrink-0 snap-start sm:w-[380px]">
                <MemeCard meme={meme} />
              </div>
            ))}
          </div>
        ) : (
          <CardSkeleton count={6} />
        )}
      </section>

      <section className="wrap pb-12 sm:pb-16">
        <SectionHeader
          index="02"
          title="Trending memes"
          subtitle="Most liked"
          to="/explore?sort=mostLiked"
          toLabel="Rank all"
        />
        {trending?.length ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
            {trending.map((meme) => (
              <MemeCard key={meme.id} meme={meme} />
            ))}
          </div>
        ) : (
          <CardSkeleton count={4} />
        )}
      </section>

      <section className="border-y border-line bg-panel/40">
        <div className="wrap py-12 sm:py-16">
          <SectionHeader
            index="03"
            title="Classic Filipino memes"
            subtitle="From the early days"
            to="/explore?sort=oldest"
            toLabel="Go to the classics"
          />
          {classics?.length ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
              {classics.map((meme) => (
                <MemeCard key={meme.id} meme={meme} />
              ))}
            </div>
          ) : (
            <CardSkeleton count={4} />
          )}
        </div>
      </section>

      <section className="wrap py-12 sm:py-16">
        <SectionHeader
          index="04"
          title="Meme categories"
          subtitle="Browse by corner"
          to="/categories"
          toLabel="All categories"
        />
        {categories?.length ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category, index) => (
              <CategoryCard key={category.id} category={category} index={index} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No categories yet"
            text="Categories appear once the first memes are uploaded."
          />
        )}
      </section>

      <section className="wrap pb-12 sm:pb-16">
        <SectionHeader
          index="05"
          title="Recently uploaded"
          subtitle="Freshly filed"
          to="/explore?sort=newest"
          toLabel="See newest"
        />
        {recent?.length ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
            {recent.map((meme) => (
              <MemeCard key={meme.id} meme={meme} />
            ))}
          </div>
        ) : (
          <CardSkeleton count={4} />
        )}
      </section>

      <section className="wrap pb-16">
        <div className="relative overflow-hidden rounded-3xl border border-line bg-panel2 px-6 py-12 sm:px-14 sm:py-16">
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-lime/10 blur-3xl" />
          <p className="kicker text-lime">No search, no algorithm</p>
          <h2 className="mt-3 max-w-2xl font-display text-3xl font-bold leading-tight sm:text-5xl">
            Need a hit of nostalgia?
          </h2>
          <p className="mt-3 max-w-xl text-bone/70">
            Pull a random meme from the archive. One click, one good memory, zero decisions.
          </p>
          <Link to="/random" className="btn-lime mt-6">
            Open a random meme
          </Link>
        </div>
      </section>
    </>
  );
}