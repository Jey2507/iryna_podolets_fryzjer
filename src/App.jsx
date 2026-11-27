import { useState } from 'react'
import Header from './sections/Header/Header'
import Hero from './sections/Hero/Hero'
import About from './sections/About/About'
import Services from './sections/Services/Services'
import Portfolio from './sections/Portfolio/Portfolio'
import Process from './sections/Process/Process'
import Testimonials from './sections/Testimonials/Testimonials'
import Booking from './sections/Booking/Booking'
import Education from './sections/Education/Education'
import Faq from './sections/Faq/Faq'
import Footer from './sections/Footer/Footer'
import { scrollToSection } from './utils/scroll'

function App() {
  // Послуга, обрана в секції Services. Новий об'єкт на кожен клік,
  // щоб Booking підхопив вибір навіть якщо обрали ту саму послугу вдруге.
  const [bookingPreset, setBookingPreset] = useState(null)

  const handleSelectService = (serviceId) => {
    setBookingPreset({ serviceId })
    scrollToSection('booking')
  }

  return (
    <>
      <Header />
      <main>
        <Hero />
        <About />
        <Portfolio />
        <Services onSelect={handleSelectService} />
        <Process />
        <Testimonials />
        <Booking preset={bookingPreset} />
        <Education />
        <Faq />
      </main>
      <Footer />
    </>
  )
}

export default App
