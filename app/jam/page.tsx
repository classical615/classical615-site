import { SiteHeader } from "../../components/SiteHeader";

export default function JamPage() {
  return (
    <div className="min-h-screen bg-purple-pale font-body text-ink">
      <SiteHeader />

      <section className="bg-yellow border-b-4 border-ink">
        <div className="mx-auto max-w-6xl px-6 py-16 text-center">
          <h1 className="font-display text-4xl sm:text-5xl leading-none">Classical 615 Jam</h1>
          <p className="mt-4 text-lg sm:text-xl">Sightreaders unite! The last Monday of every month.</p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 py-12 space-y-8">
        <div className="rounded-2xl bg-paper p-8 shadow-sm">
          <h2 className="font-display text-2xl mb-4">What it is</h2>
          <p className="leading-relaxed">The Classical 615 Jam brings Nashville&apos;s classical music community together for a night of sight-reading. Professionals, students, and aspiring players are all welcome. Bring your instrument and dive in.</p>
        </div>

        <div className="rounded-2xl bg-paper p-8 shadow-sm">
          <h2 className="font-display text-2xl mb-4">Play or just listen</h2>
          <p className="leading-relaxed">You don&apos;t have to play to join in. Come hear some beautiful music, whether it&apos;s a local composer&apos;s work in progress or an all-time classic.</p>
        </div>

        <div className="rounded-2xl bg-paper p-8 shadow-sm">
          <h2 className="font-display text-2xl mb-4">When</h2>
          <p className="leading-relaxed">The <strong>last Monday of every month</strong>.</p>
        </div>

        <div className="rounded-2xl bg-yellow p-8 shadow-sm text-center">
          <h2 className="font-display text-2xl mb-2">Never miss a jam</h2>
          <p className="mb-6 leading-relaxed">Join our Partiful community to get the details for every jam.</p>
          <a href="https://partiful.com/co/B555fmc0HvgHw54UFy0Q" target="_blank" rel="noreferrer" className="inline-block rounded-full bg-green px-6 py-3 font-semibold text-paper hover:bg-orange hover:text-ink transition-colors">Join us on Partiful</a>
        </div>
      </section>
    </div>
  );
}
