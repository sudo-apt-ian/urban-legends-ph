import { Link } from 'react-router-dom';
import { Archive, Camera, ShieldCheck, Sparkles } from 'lucide-react';

const VALUES = [
  {
    icon: Archive,
    title: 'Preserve, do not flatten',
    text: 'Every entry keeps its image, its label, and as much context as the person who remembers it can give.',
  },
  {
    icon: Camera,
    title: 'The image is the archive',
    text: 'A meme is not just a joke. It is a screenshot, a format, a moment — the file matters as much as the caption.',
  },
  {
    icon: ShieldCheck,
    title: 'Curated, not flooded',
    text: 'Entries are reviewed before publishing. Drafts stay private until they are ready.',
  },
  {
    icon: Sparkles,
    title: 'Made for rediscovery',
    text: 'The archive should feel like flipping through an old folder — then finding one thing you almost forgot.',
  },
];

export default function About() {
  return (
    <div className="wrap py-10 sm:py-14">
      <header className="max-w-3xl">
        <p className="kicker">
          <span className="text-lime">06</span>
          <span className="mx-2 text-muted/50">/</span>
          About the archive
        </p>
        <h1 className="mt-3 font-display text-4xl font-black leading-[0.95] tracking-tight sm:text-6xl">
          A folder of the internet, kept open.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-bone/70 sm:text-lg">
          Urban Legends PH is a hand-curated archive of classic Filipino memes and the internet culture
          that produced them. It is a place to look back, laugh at the same joke you have already heard,
          and find the one you had completely forgotten.
        </p>
      </header>

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {VALUES.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-2xl border border-line bg-panel/60 p-5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-lime/10 text-lime">
              <Icon size={19} />
            </span>
            <h2 className="mt-4 font-display text-lg font-semibold">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
          </div>
        ))}
      </div>

      <div className="mt-14 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-3xl border border-line bg-panel/60 p-6 sm:p-10">
          <h2 className="font-display text-2xl font-bold">How the archive works</h2>
          <ol className="mt-5 space-y-4">
            {[
              'Someone remembers a meme, a format, or a screenshot from an older internet.',
              'The image is uploaded with a title, category, tags, and the year it circulated.',
              'A curator reviews the entry — checking the image, the labels, and the context.',
              'Once published, it joins the archive and can be discovered, shared, and downloaded.',
            ].map((step, index) => (
              <li key={step} className="flex gap-4">
                <span className="font-mono text-[10px] text-lime">{String(index + 1).padStart(2, '0')}</span>
                <span className="text-sm leading-relaxed text-bone/70">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="rounded-3xl border border-line bg-panel2 p-6 sm:p-10">
          <h2 className="font-display text-2xl font-bold">Before you submit</h2>
          <ul className="mt-5 space-y-3 text-sm leading-relaxed text-bone/70">
            <li>Use images you have the right to share, and credit the source when you know it.</li>
            <li>Keep the entry about the meme, not about attacking a person or a group.</li>
            <li>Rough dates and approximate years are fine — say when it is approximate.</li>
            <li>Drafts are private until a curator publishes them.</li>
          </ul>
          <Link to="/explore" className="btn-ghost mt-6">
            Browse the archive
          </Link>
        </section>
      </div>

      <section className="mt-14 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-3xl border border-lime/20 bg-lime/[0.04] p-6 sm:p-10">
          <h2 className="font-display text-2xl font-bold">What this is not</h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-bone/60">
            It is not a scrapbook of every post, a ranked leaderboard, or a replacement for the platforms
            where the memes were born. It is a small, deliberate archive — deliberately not everything.
          </p>
        </div>
        <div className="rounded-3xl border border-line bg-panel/60 p-6 sm:p-10">
          <h2 className="font-display text-2xl font-bold">Colophon</h2>
          <p className="mt-3 text-sm leading-relaxed text-bone/60">
            Built as a React single-page app with an Express API and a MongoDB archive. Images are
            stored through Cloudinary when configured, otherwise on local disk in development.
            Typography is Bricolage Grotesque, Inter, and Space Mono.
          </p>
          <p className="mt-4 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
            <Camera size={14} className="text-lime" /> Made for nostalgia, run with care
          </p>
        </div>
      </section>
    </div>
  );
}