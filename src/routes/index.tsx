/**
 * Route Definitions
 */

import { createElement, lazy, Suspense } from 'react'
import { Navigate, RouteObject } from 'react-router-dom'
import { Skeleton } from '@/components/common/Skeleton'
import { MainLayout, PublicLayout } from '@/components/layout'
import { ProtectedRoute } from './ProtectedRoute'
import { AdminRoute } from './AdminRoute'
import { AdminLayout } from '@/components/admin/AdminLayout'

// Lazy load pages
const Landing = lazy(() => import('@/pages/Landing/Landing').then((m) => ({ default: m.Landing })))
const Login = lazy(() => import('@/pages/Auth/Login').then((m) => ({ default: m.Login })))
const Register = lazy(() => import('@/pages/Auth/Register').then((m) => ({ default: m.Register })))
const ForgotPassword = lazy(() => import('@/pages/Auth/PasswordReset').then((m) => ({ default: m.ForgotPassword })))
const ResetPassword = lazy(() => import('@/pages/Auth/PasswordReset').then((m) => ({ default: m.ResetPassword })))
const AuthCallback = lazy(() => import('@/pages/Auth/AuthCallback').then((m) => ({ default: m.AuthCallback })))
const Home = lazy(() => import('@/pages/Home/Home').then((m) => ({ default: m.Home })))
const Explore = lazy(() => import('@/pages/Explore/Explore').then((m) => ({ default: m.Explore })))
const Search = lazy(() => import('@/pages/Search/Search').then((m) => ({ default: m.Search })))
const Artist = lazy(() => import('@/pages/Artist/Artist').then((m) => ({ default: m.Artist })))
const Album = lazy(() => import('@/pages/Album/Album').then((m) => ({ default: m.Album })))
const Playlist = lazy(() => import('@/pages/Playlist/Playlist').then((m) => ({ default: m.Playlist })))
const Library = lazy(() => import('@/pages/Library/Library').then((m) => ({ default: m.Library })))
const LikedSongs = lazy(() => import('@/pages/LikedSongs/LikedSongs').then((m) => ({ default: m.LikedSongs })))
const RecentlyPlayed = lazy(() => import('@/pages/RecentlyPlayed/RecentlyPlayed').then((m) => ({ default: m.RecentlyPlayed })))
const Profile = lazy(() => import('@/pages/Profile/Profile').then((m) => ({ default: m.Profile })))
const Settings = lazy(() => import('@/pages/Settings/Settings').then((m) => ({ default: m.Settings })))

// Admin pages (lazy loaded separately for code splitting)
const AdminDashboard = lazy(() => import('@/pages/Admin/Admin').then((m) => ({ default: m.Admin })))
const AdminUsers = lazy(() => import('@/pages/Admin/Admin').then((m) => ({ default: m.Users })))
const AdminSongs = lazy(() => import('@/pages/Admin/Admin').then((m) => ({ default: m.Songs })))
const AdminArtists = lazy(() => import('@/pages/Admin/Admin').then((m) => ({ default: m.Artists })))
const AdminAlbums = lazy(() => import('@/pages/Admin/Admin').then((m) => ({ default: m.Albums })))
const AdminAnalytics = lazy(() => import('@/pages/Admin/Admin').then((m) => ({ default: m.Analytics })))
const AdminSettings = lazy(() => import('@/pages/Admin/Admin').then((m) => ({ default: m.Settings })))

// Loading fallback
const LoadingFallback = () => (
  <div className="flex-1 flex items-center justify-center">
    <Skeleton variant="card" width="100%" height={400} />
  </div>
)

const PageWrapper = ({ children }: { children: React.ReactNode }) => (
  <Suspense fallback={<LoadingFallback />}>{children}</Suspense>
)

export const routes: RouteObject[] = [
  {
    element: createElement(PublicLayout),
    children: [
      { path: '/', element: createElement(PageWrapper, { children: createElement(Landing) }) },
      { path: '/login', element: createElement(PageWrapper, { children: createElement(Login) }) },
      { path: '/register', element: createElement(PageWrapper, { children: createElement(Register) }) },
      { path: '/auth/callback', element: createElement(PageWrapper, { children: createElement(AuthCallback) }) },
      { path: '/forgot-password', element: createElement(PageWrapper, { children: createElement(ForgotPassword) }) },
      { path: '/reset-password', element: createElement(PageWrapper, { children: createElement(ResetPassword) }) },
    ],
  },
  {
    element: createElement(ProtectedRoute),
    children: [
      {
        element: createElement(MainLayout),
        children: [
          { path: '/home', element: createElement(PageWrapper, { children: createElement(Home) }) },
          { path: '/explore', element: createElement(PageWrapper, { children: createElement(Explore) }) },
          { path: '/genre/:genre', element: createElement(PageWrapper, { children: createElement(Explore) }) },
          { path: '/search', element: createElement(PageWrapper, { children: createElement(Search) }) },
          { path: '/artist/:id', element: createElement(PageWrapper, { children: createElement(Artist) }) },
          { path: '/album/:id', element: createElement(PageWrapper, { children: createElement(Album) }) },
          { path: '/playlist/:id', element: createElement(PageWrapper, { children: createElement(Playlist) }) },
          { path: '/library', element: createElement(PageWrapper, { children: createElement(Library) }) },
          { path: '/library/:tab', element: createElement(PageWrapper, { children: createElement(Library) }) },
          { path: '/liked-songs', element: createElement(PageWrapper, { children: createElement(LikedSongs) }) },
          { path: '/recently-played', element: createElement(PageWrapper, { children: createElement(RecentlyPlayed) }) },
          { path: '/profile', element: createElement(PageWrapper, { children: createElement(Profile) }) },
          { path: '/profile/:id', element: createElement(PageWrapper, { children: createElement(Profile) }) },
          { path: '/settings', element: createElement(PageWrapper, { children: createElement(Settings) }) },
        ],
      },
      {
        element: createElement(AdminRoute),
        children: [
          {
            element: createElement(AdminLayout),
            children: [
              { path: '/admin', element: createElement(PageWrapper, { children: createElement(AdminDashboard) }) },
              { path: '/admin/users', element: createElement(PageWrapper, { children: createElement(AdminUsers) }) },
              { path: '/admin/songs', element: createElement(PageWrapper, { children: createElement(AdminSongs) }) },
              { path: '/admin/artists', element: createElement(PageWrapper, { children: createElement(AdminArtists) }) },
              { path: '/admin/albums', element: createElement(PageWrapper, { children: createElement(AdminAlbums) }) },
              { path: '/admin/analytics', element: createElement(PageWrapper, { children: createElement(AdminAnalytics) }) },
              { path: '/admin/settings', element: createElement(PageWrapper, { children: createElement(AdminSettings) }) },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: createElement(Navigate, { to: '/', replace: true }) },
]
