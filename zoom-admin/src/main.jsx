import React from 'react'
import ReactDOM from 'react-dom/client'
import '../style/vendor/fontawesome-free/css/all.min.css'
import '../style/css/sb-admin-2.min.css'
import App from './App.jsx'
import './index.css'
import './components/constant/axiosAuth'
import { BrowserRouter } from 'react-router-dom'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
