import Image from "next/image";
import { SocialLinks } from "./SocialLinks";

export function SiteHeader() {
  return (
    <header className="bg-green border-b-4 border-ink">
      <div className="mx-auto max-w-6xl px-6 pt-8 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <a href="/" className="flex items-center gap-4">
            <Image src="/logo-white.png" alt="Classical 615 logo" width={56} height={56} className="shrink-0" />
            <div>
              <h1 className="font-display text-2xl sm:text-3xl text-paper leading-none">Classical 615</h1>
              <p className="mt-1 font-body text-sm text-purple-pale">Your classical music hub in Nashville, TN</p>
            </div>
          </a>
          <div className="flex w-full flex-wrap items-center gap-x-6 gap-y-4 lg:w-auto">
            <nav className="flex flex-wrap items-center gap-x-5 gap-y-3 font-body font-semibold text-xs uppercase tracking-wider text-paper sm:gap-x-6 sm:text-sm sm:tracking-widest">
              <a href="/#events" className="whitespace-nowrap hover:text-yellow transition-colors">This Week</a>
              <a href="/#calendar" className="whitespace-nowrap hover:text-yellow transition-colors">Calendar</a>
              <details className="relative">
                <summary className="list-none cursor-pointer whitespace-nowrap hover:text-yellow transition-colors select-none">Initiatives &#9662;</summary>
                <div className="absolute left-0 top-full z-50 mt-3 w-56 overflow-hidden rounded-xl border-2 border-ink bg-paper shadow-lg">
                  <a href="/jam" className="block px-5 py-3 text-ink hover:bg-yellow transition-colors">Classical 615 Jam</a>
                  <a href="/bingo" className="block px-5 py-3 text-ink hover:bg-yellow transition-colors">Bingo Contest</a>
                  <a href="https://classicallycurious.substack.com/" target="_blank" rel="noreferrer" className="block px-5 py-3 text-ink hover:bg-yellow transition-colors">Substack</a>
                </div>
              </details>
              <a href="https://airtable.com/appFeVe6brZ3ko9Ww/shr1yAX4CGBt7jAoR" target="_blank" rel="noreferrer" className="whitespace-nowrap hover:text-yellow transition-colors">Submit an Event</a>
              <a href="https://abcnashville.org/donations/classical-615/" target="_blank" rel="noreferrer" className="whitespace-nowrap rounded-full bg-yellow px-5 py-2 text-ink hover:bg-paper transition-colors">Donate</a>
            </nav>
            <SocialLinks />
          </div>
        </div>
      </div>
    </header>
  );
}
