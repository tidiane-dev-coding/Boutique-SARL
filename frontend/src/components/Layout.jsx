import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useState, useEffect } from 'react';
import Footer from './Footer';
import { shopService } from '../services/shopService';

// Helper function to get base server URL (without /api)
const getBaseUrl = () => {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  return apiUrl.replace('/api', '');
};

// Fonction pour obtenir l'image de fond selon la page
const getBackgroundImage = (pathname) => {
  const images = {
    '/': 'none', // Pas d'image de fond pour le tableau de bord pour une meilleure lisibilité
    '/products': 'url(https://images.unsplash.com/photo-1604719312566-8912e92277c6?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80)',
    '/stock': 'url(https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80)',
    '/clients': 'url(https://images.unsplash.com/photo-1521737604893-d14cc237f11d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80)',
    '/fournisseurs': 'url(https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80)',
    '/factures': 'url(https://images.unsplash.com/photo-1450101499163-c8848c66ca85?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80)',
    '/bons-commande': 'url(https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80)',
    '/bons-livraison': 'url(https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80)',
    '/confie': 'url(https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80)',
    '/inventaire': 'url(https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80)',
    '/depenses': 'url(https://images.unsplash.com/photo-1554224155-6726b3ff858f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80)',
    '/settings': 'url(https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80)'
  };
  return images[pathname] || images['/'];
};

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [shops, setShops] = useState([]);
  const [selectedShop, setSelectedShop] = useState(() => {
    const stored = localStorage.getItem('selectedShopId');
    // Return empty string if explicitly set to empty, null if not set
    return stored !== null ? stored : null;
  });
  const [currentShop, setCurrentShop] = useState(null); // Shop object with logo

  // Load shops for admin
  useEffect(() => {
    if (user?.role === 'admin') {
      shopService.getAll()
        .then((response) => {
          console.log('Shops response:', response);
          if (response.success) {
            // Filter only active shops
            const activeShops = response.data.filter(shop => shop.isActive !== false);
            console.log('Active shops:', activeShops);
            setShops(activeShops);
            // Set default shop only if no value is stored at all (null, not empty string)
            const storedShopId = localStorage.getItem('selectedShopId');
            if (storedShopId === null && activeShops.length > 0) {
              const shopId = activeShops[0]._id;
              setSelectedShop(shopId);
              localStorage.setItem('selectedShopId', shopId);
            }
          } else {
            console.error('Failed to load shops:', response.message);
          }
        })
        .catch((error) => {
          console.error('Error loading shops:', error);
        });
    } else if (user?.shop) {
      // For employees, use their assigned shop
      const shopId = user.shop._id || user.shop;
      setSelectedShop(shopId);
      localStorage.setItem('selectedShopId', shopId);
    } else if (user?.role === 'employe') {
      // Employee without shop - clear any shop selection
      setSelectedShop(null);
      localStorage.removeItem('selectedShopId');
    }
  }, [user]); // Remove selectedShop from dependencies to avoid infinite loop

  // Load current shop info (with logo) separately
  useEffect(() => {
    const loadCurrentShop = async () => {
      if (user?.role === 'admin') {
        const currentShopId = localStorage.getItem('selectedShopId');
        if (currentShopId && currentShopId !== '') {
          // Find shop in already loaded shops array
          const shop = shops.find(s => s._id === currentShopId);
          if (shop) {
            setCurrentShop(shop);
          } else if (shops.length > 0) {
            // If not found, try to fetch it
            try {
              const response = await shopService.getById(currentShopId);
              if (response.success) {
                setCurrentShop(response.data);
              }
            } catch (error) {
              console.error('Error loading shop info:', error);
              setCurrentShop(null);
            }
          }
        } else {
          setCurrentShop(null);
        }
      } else if (user?.shop) {
        // For employees, load full shop info with logo
        const shopId = user.shop._id || user.shop;
        if (typeof shopId === 'string') {
          try {
            const response = await shopService.getById(shopId);
            if (response.success) {
              setCurrentShop(response.data);
            } else {
              // Fallback to user.shop if available
              setCurrentShop(user.shop);
            }
          } catch (error) {
            console.error('Error loading shop info:', error);
            // Fallback to user.shop if available
            setCurrentShop(user.shop);
          }
        } else {
          setCurrentShop(user.shop);
        }
      } else {
        setCurrentShop(null);
      }
    };

    loadCurrentShop();
  }, [user, shops, selectedShop]); // Reload when shop selection changes

  const handleShopChange = (shopId) => {
    // Store empty string for "Toutes les boutiques", or shopId for specific shop
    const valueToStore = shopId || '';
    setSelectedShop(valueToStore);
    localStorage.setItem('selectedShopId', valueToStore);
    // Reload page to refresh data with new shop filter
    window.location.reload();
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { path: '/', label: 'Tableau de bord', icon: '📊' },
    { path: '/products', label: 'Produits', icon: '📦' },
    { path: '/stock', label: 'Stock', icon: '📋' },
    { path: '/clients', label: 'Clients', icon: '👥' },
    { path: '/fournisseurs', label: 'Fournisseurs', icon: '🏢' },
    { path: '/factures', label: 'Factures', icon: '🧾' },
    { path: '/bons-commande', label: 'Bons Commande', icon: '📝' },
    { path: '/bons-livraison', label: 'Bons Livraison', icon: '🚚' },
    { path: '/confie', label: 'Confié/Versement', icon: '💰' },
    { path: '/inventaire', label: 'Inventaire', icon: '📊' },
    { path: '/depenses', label: 'Dépenses', icon: '💸' },
    ...(user?.role === 'admin' ? [{ path: '/settings', label: 'Paramètres', icon: '⚙️' }] : [])
  ];

  const bgImage = getBackgroundImage(location.pathname);
  const isDashboard = location.pathname === '/';
  
  return (
    <div 
      className="min-h-screen relative dark:bg-gray-900"
      style={{
        backgroundImage: bgImage,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
        backgroundRepeat: 'no-repeat',
        backgroundColor: isDashboard ? (darkMode ? '#111827' : '#f0f4f8') : 'transparent',
        opacity: 1
      }}
    >
      {/* Overlay pour la lisibilité - Plus opaque pour le tableau de bord */}
      <div 
        className={`fixed inset-0 pointer-events-none ${isDashboard ? 'bg-transparent' : darkMode ? 'bg-gray-900/50' : 'bg-white/30'}`}
        style={{ zIndex: 1 }}
      />
      
      {/* Mobile menu button */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-gray-900 dark:bg-gray-800 text-white rounded-lg hover:bg-gray-800 dark:hover:bg-gray-700"
      >
        {sidebarOpen ? '✕' : '☰'}
      </button>

      {/* Dark mode toggle button */}
      <button
        onClick={toggleDarkMode}
        className="fixed top-4 right-4 z-50 p-2 bg-gray-900 dark:bg-gray-700 text-white rounded-lg hover:bg-gray-800 dark:hover:bg-gray-600 transition-colors"
        title={darkMode ? 'Mode clair' : 'Mode sombre'}
      >
        {darkMode ? '☀️' : '🌙'}
      </button>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 dark:bg-black dark:bg-opacity-70 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 w-64 lg:w-72 bg-gray-900 dark:bg-gray-800 text-white z-40 transform transition-transform duration-300 ease-in-out ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div className="flex flex-col h-full">
          <div className="p-4 lg:p-6 border-b border-gray-800 dark:border-gray-700">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1 min-w-0">
                <h1 className="text-base lg:text-lg xl:text-xl font-bold text-white dark:text-gray-100 mb-2 break-words">
                  Gestion Commerciale
                </h1>
                {user?.nom && (
                  <p className="text-sm lg:text-base text-gray-200 dark:text-gray-300 mb-1 break-words">
                    {user.nom}
                  </p>
                )}
                {user?.role && (
                  <p className="text-xs lg:text-sm text-gray-300 dark:text-gray-400 capitalize font-medium">
                    {user.role}
                  </p>
                )}
                    {user?.shop && user.role !== 'admin' && currentShop && (
                  <div className="flex items-center space-x-2 mt-1">
                    {currentShop.logo && (
                      <img 
                        src={`${getBaseUrl()}/uploads/logos/${currentShop.logo}`}
                        alt={currentShop.nom}
                        className="h-6 w-6 object-contain rounded"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    )}
                    <p className="text-xs lg:text-sm text-gray-400 dark:text-gray-500">
                      {currentShop.nom || 'Boutique'}
                    </p>
                  </div>
                )}
              </div>
              <button
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden text-gray-300 hover:text-white ml-2 flex-shrink-0"
              >
                ✕
              </button>
            </div>
            {/* Sélecteur de boutique pour admin */}
            {user?.role === 'admin' && (
              <div className="mb-4">
                <label className="block text-xs text-gray-400 dark:text-gray-500 mb-2">Boutique</label>
                {shops.length > 0 ? (
                  <div className="space-y-2">
                    <select
                      value={selectedShop || ''}
                      onChange={(e) => handleShopChange(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-gray-800 dark:bg-gray-700 text-white text-sm border border-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Toutes les boutiques</option>
                      {shops.map((shop) => (
                        <option key={shop._id} value={shop._id}>
                          {shop.nom}
                        </option>
                      ))}
                    </select>
                    {/* Display selected shop logo and name */}
                    {currentShop && selectedShop && selectedShop !== '' && (
                      <div className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-gray-800 dark:bg-gray-700 border border-gray-700 dark:border-gray-600">
                        {currentShop.logo && (
                          <img 
                            src={`${getBaseUrl()}/uploads/logos/${currentShop.logo}`}
                            alt={currentShop.nom}
                            className="h-8 w-8 object-contain rounded"
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                        )}
                        <span className="text-sm text-white dark:text-gray-100 font-medium">
                          {currentShop.nom}
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="w-full px-3 py-2 rounded-lg bg-gray-800 dark:bg-gray-700 text-gray-400 dark:text-gray-500 text-sm border border-gray-700 dark:border-gray-600">
                    <div className="flex flex-col space-y-1">
                      <span>Aucune boutique disponible</span>
                      <Link 
                        to="/settings" 
                        className="text-blue-400 dark:text-blue-300 hover:text-blue-300 dark:hover:text-blue-200 text-xs underline"
                        onClick={() => setSidebarOpen(false)}
                      >
                        Créer une boutique
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )}
            {/* Bouton de déconnexion en haut */}
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center space-x-2 px-3 py-2 rounded-lg text-gray-300 dark:text-gray-400 hover:bg-gray-800 dark:hover:bg-gray-700 transition-colors text-sm border border-gray-700 dark:border-gray-600"
            >
              <span>🚪</span>
              <span>Déconnexion</span>
            </button>
          </div>
          
          <nav className="flex-1 overflow-y-auto p-2 lg:p-4">
            {menuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center space-x-2 lg:space-x-3 px-3 lg:px-4 py-2 lg:py-3 rounded-lg mb-1 lg:mb-2 transition-colors text-sm lg:text-base ${
                  location.pathname === item.path
                    ? 'bg-blue-600 dark:bg-blue-700 text-white'
                    : 'text-gray-300 dark:text-gray-400 hover:bg-gray-800 dark:hover:bg-gray-700'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </Link>
            ))}
          </nav>

        </div>
      </div>

      {/* Main Content */}
      <div className="lg:ml-64 xl:ml-72 relative flex flex-col min-h-screen" style={{ zIndex: 10, position: 'relative' }}>
        <div className="flex-1 pt-16 lg:pt-4 p-4 lg:p-8">
          {children}
        </div>
        <Footer />
      </div>
    </div>
  );
};

export default Layout;

