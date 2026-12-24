import { Link, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Explore from './pages/Explore.jsx';
import Categories from './pages/Categories.jsx';
import Collections from './pages/Collections.jsx';
import CollectionDetail from './pages/CollectionDetail.jsx';
import MemeDetail from './pages/MemeDetail.jsx';
import Random from './pages/Random.jsx';
import About from './pages/About.jsx';
import AdminLogin from './pages/AdminLogin.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import { useAuth } from './context/AuthContext.jsx';

function RequireAdmin({ children }) {
  const { token, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-lime/30 border-t-lime" />
      </div>
    );
  }
  if (!token) return <Navigate to="/admin/login" replace />;
  return children;
}

function NotFound() {
  return (
    <div className="wrap flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-lime">404</p>
      <h1 className="mt-3 font-display text-4xl font-black">This page is not in the archive.</h1>
      <p className="mt-3 max-w-md text-sm text-muted">
        The link may be broken, or the page may have been moved.
      </p>
      <Link to="/" className="btn-lime mt-6">
        Back to home
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="explore" element={<Explore />} />
        <Route path="categories" element={<Categories />} />
        <Route path="collections" element={<Collections />} />
        <Route path="collections/:id" element={<CollectionDetail />} />
        <Route path="meme/:id" element={<MemeDetail />} />
        <Route path="random" element={<Random />} />
        <Route path="about" element={<About />} />
        <Route path="admin/login" element={<AdminLogin />} />
        <Route
          path="admin"
          element={
            <RequireAdmin>
              <AdminDashboard />
            </RequireAdmin>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}