import { Routes, Route } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import TopBar from '@/components/TopBar'
import CreatePage from '@/pages/CreatePage'
import LibraryPage from '@/pages/LibraryPage'
import HistoryPage from '@/pages/HistoryPage'
import SettingsPage from '@/pages/SettingsPage'

function App() {
  return (
    <div className="min-h-screen bg-background">
      <TopBar />
      <main className="container mx-auto px-4 py-6">
        <Routes>
          <Route path="/" element={<CreatePage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </main>
      <Toaster />
    </div>
  )
}

export default App
