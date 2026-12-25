import React from 'react'
import AppRouter from './routes/router'
import Preloader from './components/preloader/Preloader'
import { ParallaxProvider } from 'react-scroll-parallax'

function App() {
  return (
    <>
    <Preloader/>
    <ParallaxProvider>
    <AppRouter/>
    </ParallaxProvider>
    </>
  )

}

export default App