import { Suspense, lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import './App.css'
import Login from './components/login/login'
import AdminProtectdRoute from './components/protectedroutes/protect'
import { Toaster } from 'react-hot-toast'
import Loader from './components/utils/Loader'

const DashboardPage = lazy(() => import('./components/Pages/Dashboard'))
const EmployeePage = lazy(() => import('./components/Pages/Employee'))
const SummaryReportPage = lazy(() => import('./components/Pages/SummaryReport'))
const GroupPage = lazy(() => import('./components/Pages/group'))

function App() {
  return (
    <>
      <Suspense fallback={<Loader />}>
        <Routes>
          <Route path='/' element={<Login />} />
          <Route path='/dashboard' element={<AdminProtectdRoute><DashboardPage /></AdminProtectdRoute>} />
          <Route path='/employee' element={<AdminProtectdRoute><EmployeePage /></AdminProtectdRoute>} />
          <Route path='/summaryReport' element={<AdminProtectdRoute><SummaryReportPage /></AdminProtectdRoute>} />
          <Route path='/group' element={<AdminProtectdRoute><GroupPage /></AdminProtectdRoute>} />
        </Routes>
      </Suspense>
      <Toaster
        position="top-center"
        reverseOrder={false}
        toastOptions={{
          style: {
            borderRadius: '14px',
            padding: '12px 16px',
            fontSize: '14px',
            color: '#0f172a',
            boxShadow: '0 18px 40px -16px rgba(15, 23, 42, 0.3)',
          },
        }}
      />
    </>
  )
}

export default App
