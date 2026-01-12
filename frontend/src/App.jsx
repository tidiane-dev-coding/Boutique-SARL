import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Stock from './pages/Stock';
import Clients from './pages/Clients';
import Fournisseurs from './pages/Fournisseurs';
import Factures from './pages/Factures';
import BonsCommande from './pages/BonsCommande';
import BonsLivraison from './pages/BonsLivraison';
import Confie from './pages/Confie';
import Inventaire from './pages/Inventaire';
import Depenses from './pages/Depenses';
import Settings from './pages/Settings';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Toaster 
            position="top-right"
            toastOptions={{
              className: 'dark:bg-gray-800 dark:text-gray-100',
              style: {
                background: '',
                color: '',
              },
            }}
          />
        <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          }
        />
          
          <Route
            path="/products"
            element={
              <ProtectedRoute>
                <Layout>
                  <Products />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/stock"
            element={
              <ProtectedRoute>
                <Layout>
                  <Stock />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/clients"
            element={
              <ProtectedRoute>
                <Layout>
                  <Clients />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/fournisseurs"
            element={
              <ProtectedRoute>
                <Layout>
                  <Fournisseurs />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/factures"
            element={
              <ProtectedRoute>
                <Layout>
                  <Factures />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/bons-commande"
            element={
              <ProtectedRoute>
                <Layout>
                  <BonsCommande />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/bons-livraison"
            element={
              <ProtectedRoute>
                <Layout>
                  <BonsLivraison />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/confie"
            element={
              <ProtectedRoute>
                <Layout>
                  <Confie />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/inventaire"
            element={
              <ProtectedRoute>
                <Layout>
                  <Inventaire />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/depenses"
            element={
              <ProtectedRoute>
                <Layout>
                  <Depenses />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <Layout>
                  <Settings />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

