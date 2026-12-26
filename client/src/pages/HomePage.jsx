import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, MessageSquareText } from 'lucide-react'
import { useT } from '../lib/useT'

export default function HomePage() {
  const t = useT()

  return (
    <div className="flex flex-col gap-7">
      <section className="pt-5 pb-3" aria-labelledby="home-title">
        <p className="m-0 mb-[.85rem] text-[.78rem] font-[850] tracking-[.15em] text-accent">{t('home.eyebrow')}</p>
        <h1 className="m-0 text-[clamp(3.25rem,16vw,5.5rem)] leading-[.92] font-[850] tracking-[-.065em]" id="home-title">{t('home.titleLine1')}<br />{t('home.titleLine2')}</h1>
        <p className="mt-5 max-w-[38rem] text-[1.15rem] text-muted">{t('home.heroCopy')}</p>
      </section>

      <section className="min-h-[15rem] rounded-[1.35rem] border border-border bg-surface p-[1.35rem]" aria-labelledby="captions-title">
        <p className="m-0 mb-[.85rem] text-[.78rem] font-[850] tracking-[.15em] text-accent">{t('home.captionsKicker')}</p>
        <h2 className="m-0 mb-5 text-[clamp(2rem,9vw,3.4rem)] leading-none font-bold tracking-[-.05em]" id="captions-title">{t('home.captionsTitleLine1')}<br />{t('home.captionsTitleLine2')}</h2>
        <Link className="inline-flex min-h-[3.25rem] items-center justify-center gap-[.55rem] rounded-full border-0 bg-accent px-[1.15rem] py-3 font-extrabold text-accent-contrast transition-[transform,box-shadow,filter] duration-[160ms] hover:-translate-y-0.5 hover:brightness-[1.06] hover:shadow-[0_.45rem_1.1rem_rgba(0,0,0,.2)] active:translate-y-0 active:scale-[.98]" to="/captions">{t('home.captionsButton')} <ArrowRight size={20} /></Link>
        <p className="mt-3 text-[.78rem] text-muted">{t('home.captionsNote')}</p>
      </section>

      <section className="flex flex-col gap-4 rounded-[1.35rem] border border-border bg-[linear-gradient(135deg,var(--surface-2),var(--surface))] p-[1.35rem]" aria-labelledby="quick-phrases-title">
        <div className="flex items-center gap-4">
          <span className="grid h-14 w-14 flex-none place-items-center rounded-2xl bg-accent text-accent-contrast" aria-hidden="true"><MessageSquareText size={25} /></span>
          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-3">
            <h2 className="m-0 text-[1.55rem] font-bold" id="quick-phrases-title">{t('home.quickPhrases')}</h2>
            <Link className="inline-flex min-h-[2.9rem] items-center justify-center gap-[.55rem] rounded-full border-0 bg-accent px-[.9rem] py-[.65rem] text-[.9rem] font-extrabold text-accent-contrast transition-[transform,box-shadow,filter] duration-[160ms] hover:-translate-y-0.5 hover:brightness-[1.06] hover:shadow-[0_.45rem_1.1rem_rgba(0,0,0,.2)] active:translate-y-0 active:scale-[.98]" to="/phrases">{t('home.browsePhrases')} <ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>

      <section className="flex min-h-[8.5rem] items-center gap-4 rounded-[1.35rem] border border-border bg-[linear-gradient(135deg,var(--surface-2),var(--surface))] p-[1.35rem]" aria-labelledby="learn-title">
        <span className="grid h-14 w-14 flex-none place-items-center rounded-2xl bg-accent text-accent-contrast" aria-hidden="true"><BookOpen size={25} /></span>
        <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-3">
          <h2 className="m-0 text-[1.55rem] font-bold" id="learn-title">{t('home.learnTitle')}</h2>
          <Link className="inline-flex min-h-[2.9rem] items-center justify-center gap-[.55rem] rounded-full border-0 bg-accent px-[.9rem] py-[.65rem] text-[.9rem] font-extrabold text-accent-contrast transition-[transform,box-shadow,filter] duration-[160ms] hover:-translate-y-0.5 hover:brightness-[1.06] hover:shadow-[0_.45rem_1.1rem_rgba(0,0,0,.2)] active:translate-y-0 active:scale-[.98]" to="/learn">{t('home.learnButton')} <ArrowRight size={18} /></Link>
        </div>
      </section>
    </div>
  )
}
