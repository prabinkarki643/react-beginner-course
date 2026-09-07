import { Routes, Route } from "react-router-dom"
import { Toaster } from "sonner"
import { Navbar } from "@/components/layout/Navbar"
import { Footer } from "@/components/layout/Footer"
import { ScrollToTop } from "@/components/shared/scroll-to-top"
import { Home } from "@/pages/Home"
import { About } from "@/pages/About"
import { Academics } from "@/pages/Academics"
import { Faculty } from "@/pages/Faculty"
import { Gallery } from "@/pages/Gallery"
import { Contact } from "@/pages/Contact"
import { NotFound } from "@/pages/NotFound"

export default function App() {
  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <ScrollToTop />
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/academics" element={<Academics />} />
          <Route path="/faculty" element={<Faculty />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <Toaster richColors position="top-center" />
    </div>
  )
}
