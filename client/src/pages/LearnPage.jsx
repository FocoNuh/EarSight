import { BookOpen, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ASL_LESSONS } from '../data/aslLessons'
import { useT } from '../lib/useT'

export default function LearnPage() {
  const t = useT()

  return (
    <div className="flex flex-col gap-5">
      <div className="flex min-w-0 items-center justify-between pt-[.35rem]"><div className="min-w-0 wrap-anywhere"><p className="m-0 mb-[.85rem] text-[.78rem] font-[850] tracking-[.15em] text-accent">{t('learn.eyebrow')}</p><h1 className="min-w-0 m-0 text-[2.35rem] font-bold tracking-[-.04em] wrap-anywhere">{t('learn.title')}</h1></div></div>
      <p className="m-0 -mt-1 mb-1 text-muted">{t('learn.intro')}</p>
      <div className="flex flex-col gap-3">
        {ASL_LESSONS.map((lesson, index) => (
          <Link className="grid min-h-28 grid-cols-[3rem_1fr_auto] items-center gap-3 rounded-[1.35rem] border border-border bg-surface p-4 text-text no-underline transition-[transform,border-color] duration-[160ms] hover:-translate-y-0.5 hover:border-accent" key={lesson.id} to={`/learn/${lesson.id}`}>
            <span className="grid h-12 w-12 place-items-center rounded-full bg-accent font-black text-accent-contrast">{index + 1}</span>
            <div>
              <h2 className="m-0 mb-1 text-[1.1rem] font-bold">{lesson.title}</h2>
              <p className="m-0 text-[.85rem] text-muted">{lesson.description}</p>
              <span className="mt-[.45rem] inline-block text-[.78rem] font-extrabold text-accent">{t('learn.signCount', { count: lesson.items.length })}</span>
            </div>
            <span className="flex items-center gap-[.15rem] text-muted">
              <BookOpen size={20} aria-hidden="true" />
              <ChevronRight size={20} aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}
