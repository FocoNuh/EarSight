import { useState } from 'react'
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ASL_LESSONS } from '../data/aslLessons'
import { useT } from '../lib/useT'

export default function LessonPage() {
  const { lessonId } = useParams()
  const t = useT()
  const lesson = ASL_LESSONS.find((item) => item.id === lessonId)
  const [indices, setIndices] = useState({})
  const [failedPhoto, setFailedPhoto] = useState('')
  const index = indices[lessonId] ?? 0

  if (!lesson) return <Navigate to="/learn" replace />

  const item = lesson.items[index]
  const imageFailed = failedPhoto === item.photoUrl
  const isFirst = index === 0
  const isLast = index === lesson.items.length - 1

  const changeIndex = (nextIndex) => {
    setIndices((current) => ({ ...current, [lessonId]: nextIndex }))
  }

  return (
    <div className="flex flex-col gap-5">
      <Link className="inline-flex w-fit items-center gap-[.35rem] font-extrabold text-accent no-underline" to="/learn"><ArrowLeft size={18} />{t('learn.back')}</Link>
      <div className="flex min-w-0 items-center justify-between pt-[.35rem]">
        <div className="min-w-0 wrap-anywhere">
          <p className="m-0 mb-[.85rem] text-[.78rem] font-[850] tracking-[.15em] text-accent">{t('learn.eyebrow')}</p>
          <h1 className="min-w-0 m-0 text-[2.35rem] font-bold tracking-[-.04em] wrap-anywhere">{lesson.title}</h1>
        </div>
      </div>
      <p className="m-0 -mt-1 mb-1 text-muted">{lesson.description}</p>

      <section className="overflow-hidden rounded-[1.35rem] border border-border bg-surface" aria-live="polite">
        <div className="grid min-h-[18rem] place-items-center bg-surface-2">
          {imageFailed ? (
            <div className="flex min-h-[18rem] flex-col items-center justify-center gap-[.4rem] p-6 text-center text-muted">
              <span className="text-[1.25rem] font-extrabold text-text">{t('learn.photoComingSoon')}</span>
              <small className="max-w-[24rem]">{t('learn.photoHint')}</small>
            </div>
          ) : (
            <img
              className="block max-h-[32rem] w-full object-contain"
              src={item.photoUrl}
              alt={`${t('learn.photoAlt')} ${item.label}`}
              onError={() => setFailedPhoto(item.photoUrl)}
            />
          )}
        </div>
        <div className="p-5">
          <p className="m-0 text-[.78rem] font-[850] tracking-[.08em] text-accent uppercase">{t('learn.progress', { current: index + 1, total: lesson.items.length })}</p>
          <h2 className="mx-0 mt-1 mb-[.55rem] text-[clamp(2.25rem,12vw,4.25rem)] leading-none font-bold">{item.label}</h2>
          <p className="m-0 leading-[1.55] text-muted">{item.description}</p>
        </div>
      </section>

      <nav className="grid grid-cols-2 gap-[.65rem]" aria-label={t('learn.lessonNavigation')}>
        <button
          type="button"
          className="inline-flex min-h-[3.25rem] items-center justify-center gap-[.35rem] rounded-[.9rem] border border-border bg-surface p-[1px_6px] font-extrabold text-text hover:not-disabled:border-accent hover:not-disabled:text-accent disabled:cursor-default disabled:opacity-45"
          onClick={() => changeIndex(index - 1)}
          disabled={isFirst}
        >
          <ChevronLeft size={20} />{t('learn.previous')}
        </button>
        <button
          type="button"
          className="inline-flex min-h-[3.25rem] items-center justify-center gap-[.35rem] rounded-[.9rem] border border-border bg-surface p-[1px_6px] font-extrabold text-text hover:not-disabled:border-accent hover:not-disabled:text-accent disabled:cursor-default disabled:opacity-45"
          onClick={() => changeIndex(index + 1)}
          disabled={isLast}
        >
          {t('learn.next')}<ChevronRight size={20} />
        </button>
      </nav>
    </div>
  )
}
