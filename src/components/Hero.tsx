import { useEffect, useState } from 'react';
import { ArrowDownRight } from 'lucide-react';
import { HERO_PORTRAIT_URL } from '../data/previewProjects';
import { SafeImage } from './SafeImage';

const ROLES = [
  'Graphiste Designer',
  'Directeur Artistique',
  'Designer d’Identité',
] as const;

export function Hero() {
  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % ROLES.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section
      id="accueil"
      className="min-h-[calc(100svh-0px)] max-w-[1180px] mx-auto px-5 sm:px-8 pt-28 pb-16 sm:pt-32 sm:pb-20 flex flex-col justify-center"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.15fr] items-center gap-12 lg:gap-20">
        {/* Visual Portrait Ring matching original layout */}
        <div className="order-2 lg:order-1 flex justify-center">
          <div className="w-[min(370px,78vw)] aspect-square p-3 rounded-full border border-[#f04444]/85 portrait-ring-glow">
            <div className="w-full h-full rounded-full overflow-hidden bg-[#111111]">
              <SafeImage
                src={HERO_PORTRAIT_URL}
                alt="Portrait de TsiTo Erneste, designer graphique et directeur artistique"
                loading="eager"
                fallbackTitle="TsiTo Erneste"
                className="w-full h-full object-cover scale-[1.08] grayscale-[12%]"
              />
            </div>
          </div>
        </div>

        {/* Hero Copy */}
        <div className="order-1 lg:order-2 text-center lg:text-left">
          <p className="text-[13px] font-medium tracking-[0.16em] text-[#f04444] mb-4">
            Design graphique &amp; Direction artistique
          </p>

          <h1
            className="font-display font-bold text-[#f5f5f5] tracking-[-0.045em] leading-[1.04]"
            style={{
              fontSize: 'clamp(2.65rem, 5.2vw, 4.4rem)',
              textWrap: 'balance',
            }}
          >
            Bonjour, je suis{' '}
            <span className="text-[#f04444]">TsiTo Erneste</span>
          </h1>

          <div className="mt-5 mb-4 min-h-[2.4rem] flex items-center justify-center lg:justify-start">
            <h2 className="font-display text-[clamp(1.35rem,2.4vw,1.95rem)] font-medium text-[#d8d8d8]">
              Je suis{' '}
              <span
                key={roleIndex}
                className="text-[#f04444] font-semibold transition-opacity duration-300"
              >
                {ROLES[roleIndex]}
              </span>
            </h2>
          </div>

          <p className="max-w-[54ch] mx-auto lg:mx-0 text-[16px] sm:text-[17px] leading-[1.68] text-[#a9a9a9]">
            Je donne vie aux idées avec un style{' '}
            <strong className="text-[#f5f5f5] font-semibold">singulier</strong>{' '}
            et{' '}
            <strong className="text-[#f5f5f5] font-semibold">expressif</strong>,
            de l’identité visuelle à l’édition, l’affiche, le packaging et la
            direction artistique.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center lg:justify-start gap-3.5">
            <a
              href="#realisations"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#f04444] hover:bg-[#b92727] text-white text-[14px] font-semibold transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f04444]"
            >
              Voir mes réalisations
              <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center justify-center px-6 py-3 rounded-full border border-[#f04444]/85 text-[#f04444] hover:bg-[#f04444] hover:text-white text-[14px] font-semibold transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f04444]"
            >
              Me contacter
            </a>
          </div>

          <div className="mt-8 flex items-center justify-center lg:justify-start gap-6 text-[13px] font-medium text-[#a9a9a9]">
            <a
              href="https://www.linkedin.com/in/tsito-erneste-9765303b4"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#f04444] transition-colors underline underline-offset-4 decoration-white/15 hover:decoration-[#f04444]"
            >
              LinkedIn
            </a>
            <span aria-hidden="true" className="text-white/20">
              ·
            </span>
            <a
              href="mailto:tsitoerneste@gmail.com"
              className="hover:text-[#f04444] transition-colors underline underline-offset-4 decoration-white/15 hover:decoration-[#f04444]"
            >
              tsitoerneste@gmail.com
            </a>
          </div>
        </div>
      </div>

      {/* Subtle Editorial Disciplines Strip */}
      <div className="mt-16 pt-8 border-t border-white/[0.1] flex flex-wrap items-center justify-center lg:justify-between gap-x-8 gap-y-3 text-[13px] text-[#a9a9a9]">
        <span>Identité visuelle</span>
        <span aria-hidden="true" className="hidden sm:inline text-white/20">
          ·
        </span>
        <span>Affiches</span>
        <span aria-hidden="true" className="hidden sm:inline text-white/20">
          ·
        </span>
        <span>Édition</span>
        <span aria-hidden="true" className="hidden sm:inline text-white/20">
          ·
        </span>
        <span>Packaging</span>
        <span aria-hidden="true" className="hidden sm:inline text-white/20">
          ·
        </span>
        <span>Direction Artistique</span>
      </div>
    </section>
  );
}
