import { lazy, Suspense } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./Authorization/useAuth";
import Dashboard from "./Dashboard";
import Footer from "./Footer";
import Login from "./Authorization/Login";
import Settings from "./Settings";
import Meals from "./Meals";
import MealFormPage from "./MealFormPage";

const TypePage = lazy(() => import("./TypePage/TypePage"))

function RequireAuth() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <p className="p-4 text-zinc-400 text-center">Loading...</p>
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}

function AppLayout() {
  return (
    <div className="flex h-dvh min-h-screen flex-col overflow-hidden">
      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <Outlet />
      </main>
      <div className="shrink-0">
        <Footer />
      </div>
    </div>
  )
}

export default function App() {
  return (
    <div className="min-h-screen bg-zinc-900">
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<RequireAuth />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/meals/new" element={<MealFormPage />} />
            <Route path="/meals/:mealId/edit" element={<MealFormPage />} />
            <Route path="/meals" element={<Meals/>} />
            <Route
              path="/:type"
              element={
                <Suspense fallback={<p className="p-4">Loading...</p>}>
                  <TypePage />
                </Suspense>
              }
            />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div >
  )
}