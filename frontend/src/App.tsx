import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './AuthProvider';
import Layout from './components/Layout';
import RequireAdmin from './components/RequireAdmin';
import RequireAuth from './components/RequireAuth';
import Admin from './pages/Admin';
import EditPost from './pages/EditPost';
import Home from './pages/Home';
import Login from './pages/Login';
import NewPost from './pages/NewPost';
import PostPage from './pages/PostPage';
import Register from './pages/Register';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/posts/:id" element={<PostPage />} />
            <Route
              path="/posts/new"
              element={
                <RequireAuth>
                  <NewPost />
                </RequireAuth>
              }
            />
            <Route
              path="/posts/:id/edit"
              element={
                <RequireAuth>
                  <EditPost />
                </RequireAuth>
              }
            />
            <Route
              path="/admin"
              element={
                <RequireAdmin>
                  <Admin />
                </RequireAdmin>
              }
            />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
