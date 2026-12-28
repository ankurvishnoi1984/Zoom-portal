import { Suspense, lazy } from 'react'
import { RouterProvider, createBrowserRouter } from 'react-router-dom'
import './App.css'
import Login from './components/login/Login'
import Head from './components/body/Head'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import AdminProtectdRoute from './protectedroutes/protect'
import Loader from './utils/Loader'

const Dashboard = lazy(() => import('./components/dashboard/Dashboard'))
const VirtualMeeting = lazy(() => import('./components/addMeeting/VirtualMeeting'))
const PhysicalMeeting = lazy(() => import('./components/addMeeting/PhysicalMeeting'))
const MeetingDetails = lazy(() => import('./components/addMeeting/MeetingDetails'))
const MeetingDetails1 = lazy(() => import('./components/addMeeting/MeetingDetails1'))
const EditPhysicalMeeting = lazy(() => import('./components/editMeeting/PhysicalMeeting'))
const EditVirtualMeeting = lazy(() => import('./components/editMeeting/VertualMeeting'))

const withProtectedLazy = (Component) => (
  <AdminProtectdRoute>
    <Suspense fallback={<Loader />}>
      <Component />
    </Suspense>
  </AdminProtectdRoute>
)

const appRouter = createBrowserRouter([
  {
    path: '/',
    element: <Login />,
  },
  {
    path: '/',
    element: <Head />,
    children: [
      {
        path: '/dashboard',
        element: withProtectedLazy(Dashboard),
      },
      {
        path: '/virtualMeeting',
        element: withProtectedLazy(VirtualMeeting),
      },
      {
        path: '/physicalMeeting',
        element: withProtectedLazy(PhysicalMeeting),
      },
      {
        path: '/meetingDetails/:id',
        element: withProtectedLazy(MeetingDetails),
      },
      {
        path: '/meetingDetails1/:id',
        element: withProtectedLazy(MeetingDetails1),
      },
      {
        path: '/editPhysicalMeeting/:id',
        element: withProtectedLazy(EditPhysicalMeeting),
      },
      {
        path: '/editVirtualMeeting/:id',
        element: withProtectedLazy(EditVirtualMeeting),
      },
    ],
  },
])

function App() {
  return (
    <>
      <RouterProvider router={appRouter} />
      <ToastContainer autoClose={3000} newestOnTop />
    </>
  )
}

export default App
