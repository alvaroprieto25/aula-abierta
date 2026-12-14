import type { Course, Cycle, Subject, TopicSummary } from './build'

export const paths = {
  home: '/',
  cycle: (cycle: Pick<Cycle, 'slug'>) => `/${cycle.slug}`,
  course: (cycle: Pick<Cycle, 'slug'>, course: Pick<Course, 'numero'>) =>
    `/${cycle.slug}/${course.numero}`,
  subject: (
    cycle: Pick<Cycle, 'slug'>,
    course: Pick<Course, 'numero'>,
    subject: Pick<Subject, 'slug'>,
  ) => `/${cycle.slug}/${course.numero}/${subject.slug}`,
  topic: (
    cycle: Pick<Cycle, 'slug'>,
    course: Pick<Course, 'numero'>,
    subject: Pick<Subject, 'slug'>,
    topic: Pick<TopicSummary, 'slug'>,
  ) => `/${cycle.slug}/${course.numero}/${subject.slug}/${topic.slug}`,
} as const
