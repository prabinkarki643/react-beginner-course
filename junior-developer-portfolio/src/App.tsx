import { Routes, Route } from "react-router-dom"
import { Toaster } from "sonner"
import { Navbar } from "@/components/layout/Navbar"
import { Footer } from "@/components/layout/Footer"
import { PortfolioPage } from "@/pages/PortfolioPage"
import { DashboardPage } from "@/pages/DashboardPage"
import { NotFound } from "@/pages/NotFound"

export default function App() {
  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<PortfolioPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <Toaster richColors position="top-center" />
    </div>
  )
}
