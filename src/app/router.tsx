import { createBrowserRouter, type RouteObject } from 'react-router'
import { AppShell } from './AppShell'
import { RouteErrorPage } from './RouteErrorPage'
import { RouteFallback } from './RouteFallback'
import { CoursePage } from '@/pages/CoursePage'
import { CyclePage } from '@/pages/CyclePage'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { SubjectPage } from '@/pages/SubjectPage'

const basename = import.meta.env.BASE_URL.replace(/\/$/, '')

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppShell />,
    errorElement: <RouteErrorPage />,
    HydrateFallback: RouteFallback,
    children: [
      { index: true, element: <HomePage /> },
      { path: ':cycleSlug', element: <CyclePage /> },
      { path: ':cycleSlug/:courseNumber', element: <CoursePage /> },
      { path: ':cycleSlug/:courseNumber/:subjectSlug', element: <SubjectPage /> },
      {
        path: ':cycleSlug/:courseNumber/:subjectSlug/:topicSlug',
        lazy: async () => {
          const { TopicPage } = await import('@/pages/TopicPage')
          return { Component: TopicPage }
        },
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]

export const router = createBrowserRouter(routes, { basename: basename || '/' })
