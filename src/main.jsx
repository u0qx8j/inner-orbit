import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import '@fontsource-variable/inter'
import '@fontsource-variable/cormorant-garamond'
import '@fontsource-variable/cormorant-garamond/wght-italic.css'
import './styles.css'
import './discovery.css'
import App from './App.jsx'

const Router = import.meta.env.MODE === 'github-pages' ? HashRouter : BrowserRouter

createRoot(document.getElementById('root')).render(
  <React.StrictMode><Router><App /></Router></React.StrictMode>
)
