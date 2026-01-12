import { useEffect, useState } from 'react';
import { settingsService } from '../services/settingsService';
import { shopService } from '../services/shopService';
import { userService } from '../services/userService';
import { stockService } from '../services/stockService';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import toast from 'react-hot-toast';

const Settings = () => {
  const { user } = useAuth();
  const { darkMode } = useTheme();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('settings'); // 'settings', 'shops', 'employees', or 'maintenance'
  const [formData, setFormData] = useState({
    boutiqueName: '',
    adresse: '',
    telephone: '',
    email: '',
    ville: '',
    codePostal: ''
  });
  const [shops, setShops] = useState([]);
  const [loadingShops, setLoadingShops] = useState(false);
  const [shopFormData, setShopFormData] = useState({
    nom: '',
    adresse: '',
    telephone: '',
    email: '',
    ville: '',
    codePostal: '',
    isActive: true,
    logo: null
  });
  const [logoPreview, setLogoPreview] = useState(null);
  const [editingShop, setEditingShop] = useState(null);
  const [showShopForm, setShowShopForm] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [employeeFormData, setEmployeeFormData] = useState({
    nom: '',
    email: '',
    password: '',
    shop: '',
    isActive: true
  });
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [showEmployeeForm, setShowEmployeeForm] = useState(false);

  useEffect(() => {
    loadSettings();
    if (user?.role === 'admin') {
      loadShops();
      loadEmployees();
    }
  }, [user]);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const response = await settingsService.getAll();
      if (response.data.success) {
        setFormData({
          boutiqueName: response.data.data.boutiqueName || '',
          adresse: response.data.data.adresse || '',
          telephone: response.data.data.telephone || '',
          email: response.data.data.email || '',
          ville: response.data.data.ville || '',
          codePostal: response.data.data.codePostal || ''
        });
      }
    } catch (error) {
      toast.error('Erreur lors du chargement des paramètres');
    } finally {
      setLoading(false);
    }
  };

  const loadShops = async () => {
    try {
      setLoadingShops(true);
      const response = await shopService.getAll();
      if (response.success) {
        setShops(response.data);
      }
    } catch (error) {
      toast.error('Erreur lors du chargement des boutiques');
    } finally {
      setLoadingShops(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (user?.role !== 'admin') {
      toast.error('Accès réservé aux administrateurs');
      return;
    }

    try {
      setSaving(true);
      const response = await settingsService.update(formData);
      if (response.data.success) {
        toast.success('Paramètres mis à jour avec succès');
        loadSettings();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour');
    } finally {
      setSaving(false);
    }
  };

  const handleShopSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      if (editingShop) {
        const response = await shopService.update(editingShop._id, shopFormData);
        if (response.success) {
          toast.success('Boutique mise à jour avec succès');
          loadShops();
          resetShopForm();
        }
      } else {
        const response = await shopService.create(shopFormData);
        if (response.success) {
          toast.success('Boutique créée avec succès');
          loadShops();
          resetShopForm();
          // Reload page to refresh shop selector in Layout
          setTimeout(() => {
            window.location.reload();
          }, 1000);
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de l\'opération');
    } finally {
      setSaving(false);
    }
  };

  const resetShopForm = () => {
    setShopFormData({
      nom: '',
      adresse: '',
      telephone: '',
      email: '',
      ville: '',
      codePostal: '',
      isActive: true,
      logo: null
    });
    setLogoPreview(null);
    setEditingShop(null);
    setShowShopForm(false);
  };

  const handleEditShop = (shop) => {
    setEditingShop(shop);
    setShopFormData({
      nom: shop.nom || '',
      adresse: shop.adresse || '',
      telephone: shop.telephone || '',
      email: shop.email || '',
      ville: shop.ville || '',
      codePostal: shop.codePostal || '',
      isActive: shop.isActive !== false,
      logo: null
    });
    // Set logo preview if logo exists
    if (shop.logo) {
      const logoUrl = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/uploads/logos/${shop.logo}`;
      setLogoPreview(logoUrl);
    } else {
      setLogoPreview(null);
    }
    setShowShopForm(true);
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.match('image.*')) {
        toast.error('Veuillez sélectionner une image');
        return;
      }
      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('L\'image ne doit pas dépasser 5MB');
        return;
      }
      setShopFormData({ ...shopFormData, logo: file });
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteShop = async (shopId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir désactiver cette boutique ?')) {
      return;
    }

    try {
      const response = await shopService.delete(shopId);
      if (response.success) {
        toast.success('Boutique désactivée avec succès');
        loadShops();
        // Reload page to refresh shop selector in Layout
        window.location.reload();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de la désactivation');
    }
  };

  const loadEmployees = async () => {
    try {
      setLoadingEmployees(true);
      const response = await userService.getAll({ role: 'employe' });
      if (response.success) {
        setEmployees(response.data);
      }
    } catch (error) {
      toast.error('Erreur lors du chargement des employés');
    } finally {
      setLoadingEmployees(false);
    }
  };

  const handleEmployeeSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      if (editingEmployee) {
        const updateData = { ...employeeFormData };
        // Don't send password if it's empty (not being changed)
        if (!updateData.password) {
          delete updateData.password;
        }
        const response = await userService.update(editingEmployee._id, updateData);
        if (response.success) {
          toast.success('Employé mis à jour avec succès');
          loadEmployees();
          resetEmployeeForm();
        }
      } else {
        const response = await userService.create({
          ...employeeFormData,
          role: 'employe'
        });
        if (response.success) {
          toast.success('Employé créé avec succès');
          loadEmployees();
          resetEmployeeForm();
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de l\'opération');
    } finally {
      setSaving(false);
    }
  };

  const resetEmployeeForm = () => {
    setEmployeeFormData({
      nom: '',
      email: '',
      password: '',
      shop: '',
      isActive: true
    });
    setEditingEmployee(null);
    setShowEmployeeForm(false);
  };

  const handleEditEmployee = (employee) => {
    setEditingEmployee(employee);
    setEmployeeFormData({
      nom: employee.nom || '',
      email: employee.email || '',
      password: '', // Don't pre-fill password
      shop: employee.shop?._id || employee.shop || '',
      isActive: employee.isActive !== false
    });
    setShowEmployeeForm(true);
  };

  const handleDeleteEmployee = async (employeeId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir désactiver cet employé ?')) {
      return;
    }

    try {
      const response = await userService.delete(employeeId);
      if (response.success) {
        toast.success('Employé désactivé avec succès');
        loadEmployees();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de la désactivation');
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="space-y-4 lg:space-y-6 relative">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg border-2 border-gray-200 dark:border-gray-700">
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4">Paramètres</h1>
          <p className="text-red-600 dark:text-red-400 font-semibold">Accès réservé aux administrateurs</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4 lg:space-y-6 relative">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg border-2 border-gray-200 dark:border-gray-700">
          <p className="text-center py-12 text-gray-900 dark:text-gray-100 font-medium">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 lg:space-y-6 relative">
      <div className="bg-white dark:bg-gray-800 p-4 lg:p-6 rounded-lg shadow-lg border-2 border-gray-200 dark:border-gray-700">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4 lg:mb-6">Paramètres</h1>
        
        {/* Tabs */}
        <div className="flex space-x-2 mb-6 border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2 font-semibold transition-colors ${
              activeTab === 'settings'
                ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            Paramètres généraux
          </button>
          <button
            onClick={() => setActiveTab('shops')}
            className={`px-4 py-2 font-semibold transition-colors ${
              activeTab === 'shops'
                ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            Gestion des boutiques
          </button>
          <button
            onClick={() => setActiveTab('employees')}
            className={`px-4 py-2 font-semibold transition-colors ${
              activeTab === 'employees'
                ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            Gestion des employés
          </button>
          <button
            onClick={() => setActiveTab('maintenance')}
            className={`px-4 py-2 font-semibold transition-colors ${
              activeTab === 'maintenance'
                ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            Maintenance
          </button>
        </div>

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <form onSubmit={handleSubmit} className="space-y-4 lg:space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6">
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1 lg:mb-2">Nom de la boutique *</label>
              <input
                type="text"
                required
                value={formData.boutiqueName}
                onChange={(e) => setFormData({ ...formData, boutiqueName: e.target.value })}
                className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg text-sm lg:text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800"
                placeholder="Ex: Ma Boutique Commerciale"
              />
              <p className="text-xs text-gray-700 dark:text-gray-300 mt-1 font-medium">Ce nom apparaîtra sur tous les PDF générés</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1 lg:mb-2">Adresse</label>
              <input
                type="text"
                value={formData.adresse}
                onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
                className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg text-sm lg:text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800"
                placeholder="Adresse complète"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1 lg:mb-2">Ville</label>
              <input
                type="text"
                value={formData.ville}
                onChange={(e) => setFormData({ ...formData, ville: e.target.value })}
                className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg text-sm lg:text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800"
                placeholder="Ville"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1 lg:mb-2">Code postal</label>
              <input
                type="text"
                value={formData.codePostal}
                onChange={(e) => setFormData({ ...formData, codePostal: e.target.value })}
                className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg text-sm lg:text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800"
                placeholder="Code postal"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1 lg:mb-2">Téléphone</label>
              <input
                type="text"
                value={formData.telephone}
                onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg text-sm lg:text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800"
                placeholder="+224 XXX XXX XXX"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1 lg:mb-2">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg text-sm lg:text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800"
                placeholder="contact@boutique.com"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 bg-blue-600 dark:bg-blue-700 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm lg:text-base w-full sm:w-auto"
            >
              {saving ? 'Enregistrement...' : 'Enregistrer les paramètres'}
            </button>
          </div>
        </form>
        )}

        {/* Shops Tab */}
        {activeTab === 'shops' && (
          <div className="space-y-4 lg:space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-gray-100">Liste des boutiques</h2>
              <button
                onClick={() => {
                  resetShopForm();
                  setShowShopForm(true);
                }}
                className="px-4 py-2 bg-blue-600 dark:bg-blue-700 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors text-sm lg:text-base"
              >
                + Nouvelle boutique
              </button>
            </div>

            {/* Shop Form */}
            {showShopForm && (
            <div className="bg-gray-50 dark:bg-gray-900 p-4 lg:p-6 rounded-lg border-2 border-gray-200 dark:border-gray-700">
              <h3 className="text-lg lg:text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                  {editingShop ? 'Modifier la boutique' : 'Nouvelle boutique'}
                </h3>
                <form onSubmit={handleShopSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1">Nom de la boutique *</label>
                      <input
                        type="text"
                        required
                        value={shopFormData.nom}
                        onChange={(e) => setShopFormData({ ...shopFormData, nom: e.target.value })}
                        className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg text-sm lg:text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800"
                        placeholder="Ex: Boutique Centrale"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1">Adresse</label>
                      <input
                        type="text"
                        value={shopFormData.adresse}
                        onChange={(e) => setShopFormData({ ...shopFormData, adresse: e.target.value })}
                        className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg text-sm lg:text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800"
                        placeholder="Adresse complète"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1">Ville</label>
                      <input
                        type="text"
                        value={shopFormData.ville}
                        onChange={(e) => setShopFormData({ ...shopFormData, ville: e.target.value })}
                        className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg text-sm lg:text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800"
                        placeholder="Ville"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1">Code postal</label>
                      <input
                        type="text"
                        value={shopFormData.codePostal}
                        onChange={(e) => setShopFormData({ ...shopFormData, codePostal: e.target.value })}
                        className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg text-sm lg:text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800"
                        placeholder="Code postal"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1">Téléphone</label>
                      <input
                        type="text"
                        value={shopFormData.telephone}
                        onChange={(e) => setShopFormData({ ...shopFormData, telephone: e.target.value })}
                        className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg text-sm lg:text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800"
                        placeholder="+221 XX XXX XX XX"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1">Email</label>
                      <input
                        type="email"
                        value={shopFormData.email}
                        onChange={(e) => setShopFormData({ ...shopFormData, email: e.target.value })}
                        className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg text-sm lg:text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800"
                        placeholder="contact@boutique.com"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1">Logo de la boutique</label>
                      <div className="space-y-2">
                        {logoPreview && (
                          <div className="mb-2">
                            <img 
                              src={logoPreview} 
                              alt="Logo preview" 
                              className="h-20 w-20 object-contain border-2 border-gray-300 rounded-lg"
                            />
                          </div>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoChange}
                          className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg text-sm lg:text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800"
                        />
                        <p className="text-xs text-gray-600 dark:text-gray-400">Formats acceptés: JPG, PNG, GIF, WEBP (max 5MB)</p>
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={shopFormData.isActive}
                          onChange={(e) => setShopFormData({ ...shopFormData, isActive: e.target.checked })}
                          className="w-4 h-4 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500"
                        />
                        <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">Boutique active</span>
                      </label>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4">
                    <button
                      type="button"
                      onClick={resetShopForm}
                      className="px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-900 dark:text-gray-100 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors text-sm lg:text-base"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-4 py-2 bg-blue-600 dark:bg-blue-700 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm lg:text-base"
                    >
                      {saving ? 'Enregistrement...' : editingShop ? 'Modifier' : 'Créer'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Shops List */}
            {loadingShops ? (
              <div className="text-center py-12 text-gray-900 dark:text-gray-100 font-medium">Chargement...</div>
            ) : shops.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 dark:bg-gray-900 rounded-lg border-2 border-gray-200 dark:border-gray-700">
                <p className="text-gray-600 dark:text-gray-400 font-medium mb-4">Aucune boutique disponible</p>
                <button
                  onClick={() => {
                    resetShopForm();
                    setShowShopForm(true);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Créer la première boutique
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-100 dark:bg-gray-700 border-b-2 border-gray-300 dark:border-gray-600">
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">Logo</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Nom</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Adresse</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Ville</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Téléphone</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Statut</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shops.map((shop) => {
                      const logoUrl = shop.logo 
                        ? `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/uploads/logos/${shop.logo}`
                        : null;
                      return (
                        <tr key={shop._id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800">
                        <td className="px-4 py-3">
                          {logoUrl ? (
                            <img 
                              src={logoUrl} 
                              alt={shop.nom} 
                              className="h-12 w-12 object-contain border border-gray-300 rounded"
                              onError={(e) => {
                                e.target.style.display = 'none';
                              }}
                            />
                          ) : (
                            <div className="h-12 w-12 bg-gray-200 dark:bg-gray-700 rounded flex items-center justify-center text-gray-400 dark:text-gray-500 text-xs">
                              Pas de logo
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100 font-medium">{shop.nom}</td>
                        <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{shop.adresse || '-'}</td>
                        <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{shop.ville || '-'}</td>
                        <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{shop.telephone || '-'}</td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            shop.isActive !== false
                              ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                              : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                          }`}>
                            {shop.isActive !== false ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleEditShop(shop)}
                              className="px-3 py-1 bg-blue-600 dark:bg-blue-700 text-white rounded hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors text-xs"
                            >
                              Modifier
                            </button>
                            {shop.isActive !== false && (
                              <button
                                onClick={() => handleDeleteShop(shop._id)}
                                className="px-3 py-1 bg-red-600 dark:bg-red-700 text-white rounded hover:bg-red-700 dark:hover:bg-red-600 transition-colors text-xs"
                              >
                                Désactiver
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Employees Tab */}
        {activeTab === 'employees' && (
          <div className="space-y-4 lg:space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-gray-100">Liste des employés</h2>
              <button
                onClick={() => {
                  resetEmployeeForm();
                  setShowEmployeeForm(true);
                }}
                className="px-4 py-2 bg-blue-600 dark:bg-blue-700 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors text-sm lg:text-base"
              >
                + Nouvel employé
              </button>
            </div>

            {/* Employee Form */}
            {showEmployeeForm && (
            <div className="bg-gray-50 dark:bg-gray-900 p-4 lg:p-6 rounded-lg border-2 border-gray-200 dark:border-gray-700">
              <h3 className="text-lg lg:text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                  {editingEmployee ? 'Modifier l\'employé' : 'Nouvel employé'}
                </h3>
                <form onSubmit={handleEmployeeSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1">Nom complet *</label>
                      <input
                        type="text"
                        required
                        value={employeeFormData.nom}
                        onChange={(e) => setEmployeeFormData({ ...employeeFormData, nom: e.target.value })}
                        className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg text-sm lg:text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800"
                        placeholder="Ex: Jean Dupont"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1">Email *</label>
                      <input
                        type="email"
                        required
                        value={employeeFormData.email}
                        onChange={(e) => setEmployeeFormData({ ...employeeFormData, email: e.target.value })}
                        className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg text-sm lg:text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800"
                        placeholder="jean.dupont@example.com"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1">
                        Mot de passe {editingEmployee ? '(laisser vide pour ne pas changer)' : '*'}
                      </label>
                      <input
                        type="password"
                        required={!editingEmployee}
                        value={employeeFormData.password}
                        onChange={(e) => setEmployeeFormData({ ...employeeFormData, password: e.target.value })}
                        className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg text-sm lg:text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800"
                        placeholder="Minimum 6 caractères"
                        minLength={6}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1">Boutique assignée *</label>
                      <select
                        required
                        value={employeeFormData.shop}
                        onChange={(e) => setEmployeeFormData({ ...employeeFormData, shop: e.target.value })}
                        className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg text-sm lg:text-base bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800"
                      >
                        <option value="">Sélectionner une boutique</option>
                        {shops.filter(s => s.isActive !== false).map((shop) => (
                          <option key={shop._id} value={shop._id}>
                            {shop.nom}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={employeeFormData.isActive}
                          onChange={(e) => setEmployeeFormData({ ...employeeFormData, isActive: e.target.checked })}
                          className="w-4 h-4 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500"
                        />
                        <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">Employé actif</span>
                      </label>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4">
                    <button
                      type="button"
                      onClick={resetEmployeeForm}
                      className="px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-900 dark:text-gray-100 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors text-sm lg:text-base"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-4 py-2 bg-blue-600 dark:bg-blue-700 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm lg:text-base"
                    >
                      {saving ? 'Enregistrement...' : editingEmployee ? 'Modifier' : 'Créer'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Employees List */}
            {loadingEmployees ? (
              <div className="text-center py-12 text-gray-900 dark:text-gray-100 font-medium">Chargement...</div>
            ) : employees.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 dark:bg-gray-900 rounded-lg border-2 border-gray-200 dark:border-gray-700">
                <p className="text-gray-600 dark:text-gray-400 font-medium mb-4">Aucun employé enregistré</p>
                <button
                  onClick={() => {
                    resetEmployeeForm();
                    setShowEmployeeForm(true);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Créer le premier employé
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-100 dark:bg-gray-700 border-b-2 border-gray-300 dark:border-gray-600">
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">Nom</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Email</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Boutique</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Statut</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.map((employee) => (
                      <tr key={employee._id} className="border-b border-gray-200 hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100 font-medium">{employee.nom}</td>
                        <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{employee.email}</td>
                        <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                          {employee.shop?.nom || 'Non assigné'}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            employee.isActive !== false
                              ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                              : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                          }`}>
                            {employee.isActive !== false ? 'Actif' : 'Inactif'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleEditEmployee(employee)}
                              className="px-3 py-1 bg-blue-600 dark:bg-blue-700 text-white rounded hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors text-xs"
                            >
                              Modifier
                            </button>
                            {employee.isActive !== false && (
                              <button
                                onClick={() => handleDeleteEmployee(employee._id)}
                                className="px-3 py-1 bg-red-600 dark:bg-red-700 text-white rounded hover:bg-red-700 dark:hover:bg-red-600 transition-colors text-xs"
                              >
                                Désactiver
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Maintenance Tab */}
        {activeTab === 'maintenance' && (
          <div className="space-y-4 lg:space-y-6">
            <div className="mb-6">
              <h2 className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Réinitialisation des données</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Attention : Ces actions sont irréversibles. Assurez-vous de vouloir supprimer ces données avant de continuer.
              </p>
            </div>

            <div className="bg-yellow-50 dark:bg-yellow-900/20 border-2 border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-6">
              <p className="text-sm text-yellow-800 dark:text-yellow-200 font-semibold">
                ⚠️ Avertissement : Ces opérations supprimeront définitivement les données. Cette action ne peut pas être annulée.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Clear Stock */}
              <div className="bg-gray-50 dark:bg-gray-900 p-4 lg:p-6 rounded-lg border-2 border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">Réinitialiser le stock</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Remet à zéro les quantités de stock de tous les produits pour la boutique sélectionnée.
                </p>
                <button
                  onClick={async () => {
                    const selectedShopId = localStorage.getItem('selectedShopId');
                    if (!selectedShopId || selectedShopId === '') {
                      toast.error('Veuillez sélectionner une boutique');
                      return;
                    }
                    if (!window.confirm('Êtes-vous sûr de vouloir réinitialiser le stock ? Cette action est irréversible.')) {
                      return;
                    }
                    try {
                      setSaving(true);
                      const response = await stockService.clearStock(selectedShopId);
                      if (response.data.success) {
                        toast.success(response.data.message);
                      }
                    } catch (error) {
                      toast.error(error.response?.data?.message || 'Erreur lors de la réinitialisation du stock');
                    } finally {
                      setSaving(false);
                    }
                  }}
                  disabled={saving}
                  className="w-full px-4 py-2 bg-orange-600 dark:bg-orange-700 text-white rounded-lg hover:bg-orange-700 dark:hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm lg:text-base"
                >
                  {saving ? 'Traitement...' : 'Réinitialiser le stock'}
                </button>
              </div>

              {/* Clear Entries */}
              <div className="bg-gray-50 dark:bg-gray-900 p-4 lg:p-6 rounded-lg border-2 border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">Vider les entrées</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Supprime toutes les entrées de stock pour la boutique sélectionnée.
                </p>
                <button
                  onClick={async () => {
                    const selectedShopId = localStorage.getItem('selectedShopId');
                    if (!selectedShopId || selectedShopId === '') {
                      toast.error('Veuillez sélectionner une boutique');
                      return;
                    }
                    if (!window.confirm('Êtes-vous sûr de vouloir supprimer toutes les entrées de stock ? Cette action est irréversible.')) {
                      return;
                    }
                    try {
                      setSaving(true);
                      const response = await stockService.clearEntries(selectedShopId);
                      if (response.data.success) {
                        toast.success(response.data.message);
                      }
                    } catch (error) {
                      toast.error(error.response?.data?.message || 'Erreur lors de la suppression des entrées');
                    } finally {
                      setSaving(false);
                    }
                  }}
                  disabled={saving}
                  className="w-full px-4 py-2 bg-red-600 dark:bg-red-700 text-white rounded-lg hover:bg-red-700 dark:hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm lg:text-base"
                >
                  {saving ? 'Traitement...' : 'Vider les entrées'}
                </button>
              </div>

              {/* Clear Exits */}
              <div className="bg-gray-50 dark:bg-gray-900 p-4 lg:p-6 rounded-lg border-2 border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">Vider les sorties</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Supprime toutes les sorties de stock pour la boutique sélectionnée.
                </p>
                <button
                  onClick={async () => {
                    const selectedShopId = localStorage.getItem('selectedShopId');
                    if (!selectedShopId || selectedShopId === '') {
                      toast.error('Veuillez sélectionner une boutique');
                      return;
                    }
                    if (!window.confirm('Êtes-vous sûr de vouloir supprimer toutes les sorties de stock ? Cette action est irréversible.')) {
                      return;
                    }
                    try {
                      setSaving(true);
                      const response = await stockService.clearExits(selectedShopId);
                      if (response.data.success) {
                        toast.success(response.data.message);
                      }
                    } catch (error) {
                      toast.error(error.response?.data?.message || 'Erreur lors de la suppression des sorties');
                    } finally {
                      setSaving(false);
                    }
                  }}
                  disabled={saving}
                  className="w-full px-4 py-2 bg-red-600 dark:bg-red-700 text-white rounded-lg hover:bg-red-700 dark:hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm lg:text-base"
                >
                  {saving ? 'Traitement...' : 'Vider les sorties'}
                </button>
              </div>

              {/* Clear All Movements */}
              <div className="bg-gray-50 dark:bg-gray-900 p-4 lg:p-6 rounded-lg border-2 border-red-300 dark:border-red-800">
                <h3 className="text-lg font-bold text-red-700 dark:text-red-400 mb-2">Vider tout (Entrées + Sorties)</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Supprime toutes les entrées ET sorties de stock pour la boutique sélectionnée.
                </p>
                <button
                  onClick={async () => {
                    const selectedShopId = localStorage.getItem('selectedShopId');
                    if (!selectedShopId || selectedShopId === '') {
                      toast.error('Veuillez sélectionner une boutique');
                      return;
                    }
                    if (!window.confirm('⚠️ ATTENTION : Vous êtes sur le point de supprimer TOUTES les entrées ET sorties de stock. Cette action est irréversible. Continuer ?')) {
                      return;
                    }
                    try {
                      setSaving(true);
                      const response = await stockService.clearAllMovements(selectedShopId);
                      if (response.data.success) {
                        toast.success(response.data.message);
                      }
                    } catch (error) {
                      toast.error(error.response?.data?.message || 'Erreur lors de la suppression des mouvements');
                    } finally {
                      setSaving(false);
                    }
                  }}
                  disabled={saving}
                  className="w-full px-4 py-2 bg-red-700 dark:bg-red-800 text-white rounded-lg hover:bg-red-800 dark:hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm lg:text-base font-semibold"
                >
                  {saving ? 'Traitement...' : '⚠️ Vider tout'}
                </button>
              </div>
            </div>

            <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-800 rounded-lg">
              <p className="text-sm text-blue-800 dark:text-blue-200">
                <strong>Note :</strong> Les opérations ci-dessus affectent uniquement la boutique actuellement sélectionnée dans le menu latéral. 
                Pour vider les données d'une autre boutique, sélectionnez-la d'abord dans le menu latéral.
              </p>
            </div>

            {/* Réinitialisation pour toutes les boutiques */}
            <div className="mt-8 pt-8 border-t-4 border-red-300 dark:border-red-800">
              <div className="mb-6">
                <h2 className="text-xl lg:text-2xl font-bold text-red-700 dark:text-red-400 mb-2">⚠️ Réinitialisation pour TOUTES les boutiques</h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Ces actions réinitialiseront les données pour <strong>TOUTES les boutiques</strong> en une seule fois. Utilisez avec extrême prudence.
                </p>
              </div>

              <div className="bg-red-50 dark:bg-red-900/20 border-2 border-red-300 dark:border-red-800 rounded-lg p-4 mb-6">
                <p className="text-sm text-red-800 dark:text-red-200 font-semibold">
                  ⚠️ ATTENTION CRITIQUE : Ces opérations supprimeront définitivement les données de TOUTES les boutiques. Cette action ne peut pas être annulée.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Clear Stock All */}
                <div className="bg-gray-50 dark:bg-gray-900 p-4 lg:p-6 rounded-lg border-2 border-red-300 dark:border-red-800">
                  <h3 className="text-lg font-bold text-red-700 dark:text-red-400 mb-2">Réinitialiser le stock (Toutes)</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    Remet à zéro les quantités de stock de tous les produits dans toutes les boutiques.
                  </p>
                  <button
                    onClick={async () => {
                      if (!window.confirm('⚠️ ATTENTION : Vous êtes sur le point de réinitialiser le stock pour TOUTES les boutiques. Cette action est irréversible. Continuer ?')) {
                        return;
                      }
                      try {
                        setSaving(true);
                        const response = await stockService.clearStockAll();
                        if (response.data.success) {
                          toast.success(response.data.message);
                        }
                      } catch (error) {
                        toast.error(error.response?.data?.message || 'Erreur lors de la réinitialisation du stock');
                      } finally {
                        setSaving(false);
                      }
                    }}
                    disabled={saving}
                    className="w-full px-4 py-2 bg-red-600 dark:bg-red-700 text-white rounded-lg hover:bg-red-700 dark:hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm lg:text-base font-semibold"
                  >
                    {saving ? 'Traitement...' : '⚠️ Réinitialiser le stock (Toutes)'}
                  </button>
                </div>

                {/* Clear Entries All */}
                <div className="bg-gray-50 dark:bg-gray-900 p-4 lg:p-6 rounded-lg border-2 border-red-300 dark:border-red-800">
                  <h3 className="text-lg font-bold text-red-700 dark:text-red-400 mb-2">Vider les entrées (Toutes)</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    Supprime toutes les entrées de stock dans toutes les boutiques.
                  </p>
                  <button
                    onClick={async () => {
                      if (!window.confirm('⚠️ ATTENTION : Vous êtes sur le point de supprimer toutes les entrées de stock pour TOUTES les boutiques. Cette action est irréversible. Continuer ?')) {
                        return;
                      }
                      try {
                        setSaving(true);
                        const response = await stockService.clearEntriesAll();
                        if (response.data.success) {
                          toast.success(response.data.message);
                        }
                      } catch (error) {
                        toast.error(error.response?.data?.message || 'Erreur lors de la suppression des entrées');
                      } finally {
                        setSaving(false);
                      }
                    }}
                    disabled={saving}
                    className="w-full px-4 py-2 bg-red-600 dark:bg-red-700 text-white rounded-lg hover:bg-red-700 dark:hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm lg:text-base font-semibold"
                  >
                    {saving ? 'Traitement...' : '⚠️ Vider les entrées (Toutes)'}
                  </button>
                </div>

                {/* Clear Exits All */}
                <div className="bg-gray-50 dark:bg-gray-900 p-4 lg:p-6 rounded-lg border-2 border-red-300 dark:border-red-800">
                  <h3 className="text-lg font-bold text-red-700 dark:text-red-400 mb-2">Vider les sorties (Toutes)</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    Supprime toutes les sorties de stock dans toutes les boutiques.
                  </p>
                  <button
                    onClick={async () => {
                      if (!window.confirm('⚠️ ATTENTION : Vous êtes sur le point de supprimer toutes les sorties de stock pour TOUTES les boutiques. Cette action est irréversible. Continuer ?')) {
                        return;
                      }
                      try {
                        setSaving(true);
                        const response = await stockService.clearExitsAll();
                        if (response.data.success) {
                          toast.success(response.data.message);
                        }
                      } catch (error) {
                        toast.error(error.response?.data?.message || 'Erreur lors de la suppression des sorties');
                      } finally {
                        setSaving(false);
                      }
                    }}
                    disabled={saving}
                    className="w-full px-4 py-2 bg-red-600 dark:bg-red-700 text-white rounded-lg hover:bg-red-700 dark:hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm lg:text-base font-semibold"
                  >
                    {saving ? 'Traitement...' : '⚠️ Vider les sorties (Toutes)'}
                  </button>
                </div>

                {/* Clear All Movements All */}
                <div className="bg-gray-50 dark:bg-gray-900 p-4 lg:p-6 rounded-lg border-2 border-red-400 dark:border-red-900">
                  <h3 className="text-lg font-bold text-red-800 dark:text-red-300 mb-2">Vider tout (Toutes les boutiques)</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    Supprime toutes les entrées ET sorties de stock dans toutes les boutiques.
                  </p>
                  <button
                    onClick={async () => {
                      if (!window.confirm('⚠️⚠️⚠️ ATTENTION CRITIQUE : Vous êtes sur le point de supprimer TOUTES les entrées ET sorties de stock pour TOUTES les boutiques. Cette action est irréversible et affectera toutes les boutiques. Êtes-vous absolument sûr de vouloir continuer ?')) {
                        return;
                      }
                      try {
                        setSaving(true);
                        const response = await stockService.clearAllMovementsAll();
                        if (response.data.success) {
                          toast.success(response.data.message);
                        }
                      } catch (error) {
                        toast.error(error.response?.data?.message || 'Erreur lors de la suppression des mouvements');
                      } finally {
                        setSaving(false);
                      }
                    }}
                    disabled={saving}
                    className="w-full px-4 py-2 bg-red-800 dark:bg-red-900 text-white rounded-lg hover:bg-red-900 dark:hover:bg-red-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm lg:text-base font-bold"
                  >
                    {saving ? 'Traitement...' : '⚠️⚠️ Vider tout (Toutes)'}
                  </button>
                </div>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};

export default Settings;

