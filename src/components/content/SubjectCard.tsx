import { ArrowRight, Clock, FileText } from 'lucide-react'
import { Link } from 'react-router'
import type { Course, Cycle, Subject } from '@/features/content/build'
import { paths } from '@/features/content/urls'

interface SubjectCardProps {
  cycle: Cycle
  course: Course
  subject: Subject
}

export function SubjectCard({ cycle, course, subject }: SubjectCardProps) {
  return (
    <Link
      to={paths.subject(cycle, course, subject)}
      className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-brand-500/50"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold text-slate-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
            {subject.nombre}
          </h3>
          {subject.codigo ? (
            <p className="mt-0.5 font-mono text-[0.68rem] tracking-wide text-slate-400 dark:text-slate-500">
              Código {subject.codigo}
            </p>
          ) : null}
        </div>
        <ArrowRight
          className="mt-1 size-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-brand-600 dark:group-hover:text-brand-400"
          aria-hidden
        />
      </div>

      {subject.descripcion ? (
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {subject.descripcion}
        </p>
      ) : null}

      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-4 text-xs text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <FileText className="size-3.5" aria-hidden />
          {subject.topics.length} {subject.topics.length === 1 ? 'tema' : 'temas'}
        </span>
        {subject.horas ? (
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-3.5" aria-hidden />
            {subject.horas} h
          </span>
        ) : null}
      </div>
    </Link>
  )
}
