import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, MessageSquareText, Mic } from 'lucide-react'
import { useT } from '../lib/useT'

export default function HomePage() {
  const t = useT()

  return (
    <div className="flex flex-col gap-7">
      <section className="pt-5 pb-3" aria-labelledby="home-title">
        <div className="mb-[.85rem] flex items-center gap-3">
          <span className="h-px w-10 bg-accent" aria-hidden="true" />
          <p className="m-0 text-[.78rem] font-[850] tracking-[.15em] text-accent">{t('home.eyebrow')}</p>
        </div>
        <h1 className="m-0 max-w-[46rem] text-[clamp(3.25rem,16vw,5.5rem)] leading-[.92] font-[850] tracking-[-.065em]" id="home-title">{t('home.titleLine1')}<br />{t('home.titleLine2')}</h1>
        <p className="mt-5 max-w-[34rem] text-[1.15rem] leading-[1.65] text-muted">{t('home.heroCopy')}</p>
      </section>

      <section className="relative overflow-hidden rounded-[1.35rem] border border-border bg-[linear-gradient(135deg,var(--surface-2),var(--surface))] p-[1.35rem]" aria-labelledby="captions-title">
        <span className="pointer-events-none absolute -top-20 right-[-3rem] h-44 w-44 rounded-full bg-accent opacity-[.08] blur-3xl" aria-hidden="true" />
        <div className="relative grid gap-6 lg:grid-cols-[1.15fr_.85fr] lg:items-end">
          <div>
            <div className="mb-5 flex items-center gap-3">
              <span className="grid h-14 w-14 flex-none place-items-center rounded-2xl bg-accent text-accent-contrast" aria-hidden="true"><Mic size={26} /></span>
              <p className="m-0 text-[.78rem] font-[850] tracking-[.15em] text-accent">{t('home.captionsKicker')}</p>
            </div>
            <h2 className="m-0 mb-5 max-w-[28rem] text-[clamp(2.25rem,9vw,3.65rem)] leading-[.98] font-bold tracking-[-.05em]" id="captions-title">{t('home.captionsTitleLine1')}<br />{t('home.captionsTitleLine2')}</h2>
            <Link className="inline-flex min-h-[3.25rem] items-center justify-center gap-[.55rem] rounded-full border-0 bg-accent px-[1.15rem] py-3 font-extrabold text-accent-contrast transition-[transform,box-shadow,filter] duration-[160ms] hover:-translate-y-0.5 hover:brightness-[1.06] hover:shadow-[0_.45rem_1.1rem_rgba(0,0,0,.2)] active:translate-y-0 active:scale-[.98]" to="/captions">{t('home.captionsButton')} <ArrowRight size={20} /></Link>
            <p className="mt-3 mb-0 text-[.78rem] text-muted">{t('home.captionsNote')}</p>
          </div>

          <div className="hidden min-h-[15rem] items-end lg:flex" aria-hidden="true">
            <div className="w-full rounded-[1.05rem] border border-border bg-caption-bg p-4 shadow-[0_1.1rem_3rem_rgba(0,0,0,.18)]">
              <div className="mb-4 flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-[.72rem] font-bold text-accent">
                  <span className="h-2 w-2 rounded-full bg-accent" />
                  {t('captions.listening')}
                </span>
              </div>
              <p className="m-0 text-[1.35rem] leading-[1.45] font-bold text-text">{t('home.previewText')}</p>
              <div className="mt-5 flex h-8 items-end gap-1" aria-hidden="true">
                {[.35, .55, .8, .45, .95, .65, .42, .75, .5].map((height, index) => (
                  <span className="w-1 rounded-full bg-accent opacity-70" style={{ height: `${height * 100}%` }} key={index} />
                ))}
              </div>
            </div>
          </div>
        </div>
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
