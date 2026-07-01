import { createBrowserRouter } from 'react-router-dom';

import { App } from '../App';
import { ArchivePage } from '../pages/ArchivePage';
import { AuthPage } from '../pages/AuthPage';
import { DashboardPage } from '../pages/DashboardPage';
import { EntryDetailPage } from '../pages/EntryDetailPage';
import { LandingPage } from '../pages/LandingPage';
import { ProtectedRoute } from './ProtectedRoute';

export const router = createBrowserRouter([
  {
    element: <App />,
    children: [
      {
        path: '/',
        element: <LandingPage />,
      },
      {
        path: '/login',
        element: <AuthPage mode="login" />,
      },
      {
        path: '/register',
        element: <AuthPage mode="register" />,
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: '/movies',
            element: <ArchivePage kind="movie" />,
          },
          {
            path: '/tv',
            element: <ArchivePage kind="tv" />,
          },
          {
            path: '/books',
            element: <ArchivePage kind="book" />,
          },
          {
            path: '/dashboard',
            element: <DashboardPage />,
          },
          {
            path: '/:kind/:id',
            element: <EntryDetailPage />,
          },
        ],
      },
    ],
  },
]);
