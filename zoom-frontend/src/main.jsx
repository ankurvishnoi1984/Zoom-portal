import React from 'react'
import ReactDOM from 'react-dom/client'
import '../assets/css/bootstrap/css/bootstrap.min.css'
import '../assets/icon/themify-icons/themify-icons.css'
import '../assets/icon/font-awesome/css/font-awesome.min.css'
import '../assets/icon/icofont/css/icofont.css'
import '../assets/css/style.css'
import App from './App.jsx'
import './index.css'
import './utils/axiosAuth'
import { LoginContextProvider } from './context/LoginContext.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <LoginContextProvider>
      <App />
    </LoginContextProvider>
  </React.StrictMode>,
)
