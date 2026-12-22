import { ABOUT_WORKSPACE_URL } from '../data/previewProjects';
import { SafeImage } from './SafeImage';

const EXPERTISES = [
  {
    number: '01.',
    title: 'Identité visuelle & Systèmes de marque',
    description:
      'Logotypes, monogrammes, palettes chromatiques, typographies et chartes graphiques complètes conçues pour durer.',
  },
  {
    number: '02.',
    title: 'Affiches & Design éditorial',
    description:
      'Compositions typographiques expressives, affiches culturelles ou événementielles, catalogues, livres et mises en page rigoureuses.',
  },
  {
    number: '03.',
    title: 'Packaging & Direction artistique',
    description:
      'Habillages produits, choix des papiers et finitions, mises en scène visuelles et cohérence globale de campagne.',
  },
] as const;

export function About() {
  return (
    <section
      id="a-propos"
      className="border-t border-white/[0.08] py-20 sm:py-28"
    >
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] items-center gap-14 lg:gap-20">
          {/* Editorial Copy */}
          <div>
            <p className="text-[13px] font-medium tracking-[0.16em] text-[#f04444] mb-4">
              À propos
            </p>
            <h2
              className="font-display font-bold text-[#f5f5f5] tracking-[-0.04em] leading-[1.06]"
              style={{
                fontSize: 'clamp(2.2rem, 4vw, 3.5rem)',
                textWrap: 'balance',
              }}
            >
              Créer avec <span className="text-[#f04444]">sens</span> et
              caractère.
            </h2>

            <div className="mt-7 space-y-5 text-[16px] leading-[1.72] text-[#a9a9a9] max-w-[60ch]">
              <p>
                <strong className="text-[#f5f5f5] font-semibold">
                  TsiTo Erneste
                </strong>{' '}
                est un designer graphique et directeur artistique indépendant.
                Autodidacte animé par la culture visuelle et la typographie, il
                façonne des images mémorables où chaque détail répond à une
                intention précise.
              </p>
              <p>
                Son approche se construit à la croisée de l’esthétique urbaine,
                des grilles éditoriales suisses et de la direction artistique
                contemporaine. De l’identité visuelle à l’affiche, de l’édition
                au packaging, il accompagne les marques et les institutions
                exigeantes avec une vision cohérente.
              </p>
              <p>
                Sa conviction : transformer une idée brute en un territoire
                visuel fort, lisible et immédiatement reconnaissable.
              </p>
            </div>

            <div className="mt-9 flex flex-wrap gap-3.5">
              <a
                href="#realisations"
                className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#f04444] hover:bg-[#b92727] text-white text-[14px] font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Explorer mes réalisations
              </a>
              <a
                href="#contact"
                className="inline-flex items-center justify-center px-6 py-3 rounded-full border border-white/20 text-[#f5f5f5] hover:border-[#f04444] hover:text-[#f04444] text-[14px] font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Me contacter
              </a>
            </div>
          </div>

          {/* Tilted Editorial Card preserving original site signature */}
          <div className="flex justify-center lg:justify-end">
            <figure className="w-full max-w-[460px] p-3 bg-[#141414] border border-white/[0.12] rounded-sm lg:rotate-2 transition-transform duration-300 hover:rotate-0">
              <div className="aspect-[4/3] overflow-hidden bg-[#0e0e0e]">
                <SafeImage
                  src={ABOUT_WORKSPACE_URL}
                  alt="Espace de travail de TsiTo Erneste avec nuancier Pantone, épreuves d’affiches et ouvrage de grilles typographiques"
                  fallbackTitle="Atelier de design"
                  className="w-full h-full object-cover saturate-[0.88]"
                />
              </div>
              <figcaption className="flex items-center justify-between pt-4 pb-1 px-1 text-[12px] tracking-[0.06em] text-[#a9a9a9]">
                <span className="text-[#f04444] font-semibold tabular-nums">
                  01
                </span>
                <span>Identité · Affiches · Édition</span>
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Disciplines List (no cards-within-cards, clean hairline dividers) */}
        <div className="mt-20 pt-12 border-t border-white/[0.1] grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12">
          {EXPERTISES.map((item) => (
            <div key={item.number} className="space-y-2.5">
              <h3 className="font-display text-[18px] font-semibold text-[#f5f5f5] leading-snug">
                <span className="text-[#f04444] mr-2 tabular-nums">
                  {item.number}
                </span>
                {item.title}
              </h3>
              <p className="text-[14px] leading-[1.68] text-[#a9a9a9]">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
