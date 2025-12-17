import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { GoogleOAuthProvider } from '@react-oauth/google'

import App from './App'
import './index.css' // Global Design System

const container = document.getElementById('root')
const root = createRoot(container)

root.render(
    <React.StrictMode>
        <GoogleOAuthProvider clientId="586412625716-ppgq0mavap71roo9gbc1ki9c0fbcl66o.apps.googleusercontent.com">
            <BrowserRouter>
                <App />
            </BrowserRouter>
        </GoogleOAuthProvider>
    </React.StrictMode>
)
