import { Mail, ArrowUpRight, LayoutGrid } from 'lucide-react';

export function Contact() {
  return (
    <section
      id="contact"
      className="border-t border-white/[0.08] py-20 sm:py-28"
    >
      <div className="max-w-[920px] mx-auto px-5 sm:px-8 text-center">
        <p className="text-[13px] font-medium tracking-[0.16em] text-[#f04444] mb-4">
          Contact
        </p>
        <h2
          className="font-display font-bold text-[#f5f5f5] tracking-[-0.04em] leading-[1.06]"
          style={{
            fontSize: 'clamp(2.2rem, 4.2vw, 3.6rem)',
            textWrap: 'balance',
          }}
        >
          Construisons quelque chose d’
          <span className="text-[#f04444]">exceptionnel</span>.
        </h2>
        <p className="mt-5 max-w-[54ch] mx-auto text-[16px] leading-[1.7] text-[#a9a9a9]">
          Parlez-moi de votre marque, de votre projet d’identité, d’affiche,
          d’édition ou de packaging. Je vous répondrai avec plaisir pour
          imaginer ensemble la meilleure direction artistique.
        </p>

        {/* Contact Grid matching original 3-card structure */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
          <a
            href="mailto:tsitoerneste@gmail.com"
            className="group flex items-center gap-4 p-5 rounded-xl bg-[#141414] border border-white/[0.12] hover:border-[#f04444] transition-all duration-200 hover:-translate-y-0.5"
          >
            <span className="w-12 h-12 rounded-full bg-[#f04444]/12 text-[#f04444] flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-[12px] text-[#a9a9a9] mb-0.5">
                Email
              </span>
              <span className="block text-[14px] font-semibold text-[#f5f5f5] group-hover:text-[#f04444] transition-colors truncate">
                tsitoerneste@gmail.com
              </span>
            </span>
          </a>

          <a
            href="https://www.linkedin.com/in/tsito-erneste-9765303b4"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-4 p-5 rounded-xl bg-[#141414] border border-white/[0.12] hover:border-[#f04444] transition-all duration-200 hover:-translate-y-0.5"
          >
            <span className="w-12 h-12 rounded-full bg-[#f04444]/12 text-[#f04444] flex items-center justify-center shrink-0 font-display font-bold text-[17px]">
              in
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[12px] text-[#a9a9a9] mb-0.5">
                LinkedIn
              </span>
              <span className="flex items-center gap-1 text-[14px] font-semibold text-[#f5f5f5] group-hover:text-[#f04444] transition-colors">
                <span className="truncate">Échangeons sur LinkedIn</span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </span>
            </span>
          </a>

          <a
            href="#realisations"
            className="group flex items-center gap-4 p-5 rounded-xl bg-[#141414] border border-white/[0.12] hover:border-[#f04444] transition-all duration-200 hover:-translate-y-0.5"
          >
            <span className="w-12 h-12 rounded-full bg-[#f04444]/12 text-[#f04444] flex items-center justify-center shrink-0">
              <LayoutGrid className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-[12px] text-[#a9a9a9] mb-0.5">
                Portfolio
              </span>
              <span className="block text-[14px] font-semibold text-[#f5f5f5] group-hover:text-[#f04444] transition-colors truncate">
                Voir mes réalisations
              </span>
            </span>
          </a>
        </div>

        <div className="mt-12 pt-10 border-t border-white/[0.1]">
          <p className="text-[15px] text-[#a9a9a9] max-w-[56ch] mx-auto">
            Disponible pour des collaborations en design graphique, identité
            visuelle, affiches, édition, packaging et direction artistique.
          </p>
          <a
            href="mailto:tsitoerneste@gmail.com?subject=Nouveau%20projet%20de%20design%20graphique"
            className="mt-6 inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-[#f04444] hover:bg-[#b92727] text-white text-[14px] font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            Démarrer une conversation
          </a>
        </div>
      </div>
    </section>
  );
}
