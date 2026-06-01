import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { AppLayout } from '@/components/layout/AppLayout'
import { TestCreationShell } from '@/components/test-creation/TestCreationShell'
import { LoginPage } from '@/pages/LoginPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { TestTrackingPage } from '@/pages/TestTrackingPage'
import { TestFormPage } from '@/pages/TestFormPage'
import { QuestionsPage } from '@/pages/QuestionsPage'
import { PreviewPage } from '@/pages/PreviewPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/tracking" element={<TestTrackingPage />} />
            <Route path="/tests/new" element={<TestFormPage />} />
            <Route path="/tests/:id/edit" element={<TestFormPage />} />
          </Route>
          <Route element={<TestCreationShell />}>
            <Route path="/tests/:id/questions" element={<QuestionsPage />} />
            <Route path="/tests/:id/preview" element={<PreviewPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
