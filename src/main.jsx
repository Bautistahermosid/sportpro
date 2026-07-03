import React from 'react'
import ReactDOM from 'react-dom/client'
import { AuthProvider } from './contexts/AuthContext.jsx'
import { CalendarEventsProvider } from './contexts/CalendarEventsContext.jsx'

import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <CalendarEventsProvider>
          <App />
      </CalendarEventsProvider>
    </AuthProvider>
  </React.StrictMode>,
)
