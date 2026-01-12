import { useEffect, useState } from 'react';
import { productService } from '../services/productService';
import toast from 'react-hot-toast';
import { formatCurrency } from '../utils/currency';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    nom: '',
    categorie: '',
    prixAchat: '',
    prixVente: '',
    stockActuel: '',
    seuilMinimum: '',
    unite: 'unité',
    description: ''
  });
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [lowStock, setLowStock] = useState(false);

  useEffect(() => {
    loadProducts();
    loadCategories();
  }, [search, lowStock]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (lowStock) params.lowStock = 'true';
      const response = await productService.getAll(params);
      if (response.data.success) {
        setProducts(response.data.data);
      }
    } catch (error) {
      toast.error('Erreur lors du chargement des produits');
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const response = await productService.getCategories();
      if (response.data.success) {
        setCategories(response.data.data);
      }
    } catch (error) {
      console.error('Error loading categories');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        prixAchat: parseFloat(formData.prixAchat),
        prixVente: parseFloat(formData.prixVente),
        stockActuel: parseFloat(formData.stockActuel) || 0,
        seuilMinimum: parseFloat(formData.seuilMinimum) || 0
      };

      if (editingProduct) {
        await productService.update(editingProduct._id, data);
        toast.success('Produit mis à jour');
      } else {
        await productService.create(data);
        toast.success('Produit créé');
      }
      
      setShowModal(false);
      resetForm();
      loadProducts();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de la sauvegarde');
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      nom: product.nom,
      categorie: product.categorie,
      prixAchat: product.prixAchat,
      prixVente: product.prixVente,
      stockActuel: product.stockActuel,
      seuilMinimum: product.seuilMinimum,
      unite: product.unite || 'unité',
      description: product.description || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
      try {
        await productService.delete(id);
        toast.success('Produit supprimé');
        loadProducts();
      } catch (error) {
        toast.error('Erreur lors de la suppression');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      nom: '',
      categorie: '',
      prixAchat: '',
      prixVente: '',
      stockActuel: '',
      seuilMinimum: '',
      unite: 'unité',
      description: ''
    });
    setEditingProduct(null);
  };

  return (
    <div className="space-y-4 lg:space-y-6 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">Produits</h1>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="bg-blue-600 text-white px-4 py-2 lg:px-6 lg:py-2 rounded-lg hover:bg-blue-700 text-sm lg:text-base w-full sm:w-auto"
        >
          + Nouveau produit
        </button>
      </div>

      <div className="bg-white p-4 rounded-lg shadow flex flex-col sm:flex-row gap-4">
        <input
          type="text"
          placeholder="Rechercher..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-4 py-2 border rounded-lg text-sm"
        />
        <label className="flex items-center space-x-2 text-sm">
          <input
            type="checkbox"
            checked={lowStock}
            onChange={(e) => setLowStock(e.target.checked)}
            className="rounded"
          />
          <span>Stock faible uniquement</span>
        </label>
      </div>

      {loading ? (
        <div className="text-center py-12">Chargement...</div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nom</th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Catégorie</th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Prix Achat</th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Prix Vente</th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Seuil</th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {products.map((product) => (
                <tr key={product._id} className={product.stockActuel <= product.seuilMinimum ? 'bg-red-50' : ''}>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4 font-medium break-words min-w-[120px]">{product.nom}</td>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4 break-words">{product.categorie}</td>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4 text-sm break-words">{formatCurrency(product.prixAchat)}</td>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4 text-sm break-words">{formatCurrency(product.prixVente)}</td>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4 break-words">
                    <span className={product.stockActuel <= product.seuilMinimum ? 'text-red-600 font-bold' : ''}>
                      {product.stockActuel} {product.unite}
                    </span>
                  </td>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4 break-words">{product.seuilMinimum} {product.unite}</td>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4">
                    <div className="flex flex-col sm:flex-row gap-1 sm:gap-2">
                      <button
                        onClick={() => handleEdit(product)}
                        className="text-blue-600 hover:underline text-xs sm:text-sm"
                      >
                        Modifier
                      </button>
                      <button
                        onClick={() => handleDelete(product._id)}
                        className="text-red-600 hover:underline text-xs sm:text-sm"
                      >
                        Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-4 lg:p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">
              {editingProduct ? 'Modifier le produit' : 'Nouveau produit'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Nom *</label>
                  <input
                    type="text"
                    required
                    value={formData.nom}
                    onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Catégorie *</label>
                  <input
                    type="text"
                    required
                    list="categories"
                    value={formData.categorie}
                    onChange={(e) => setFormData({ ...formData, categorie: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                  <datalist id="categories">
                    {categories.map((cat) => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Prix d'achat *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.prixAchat}
                    onChange={(e) => setFormData({ ...formData, prixAchat: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Prix de vente *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.prixVente}
                    onChange={(e) => setFormData({ ...formData, prixVente: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Stock actuel</label>
                  <input
                    type="number"
                    value={formData.stockActuel}
                    onChange={(e) => setFormData({ ...formData, stockActuel: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Seuil minimum *</label>
                  <input
                    type="number"
                    required
                    value={formData.seuilMinimum}
                    onChange={(e) => setFormData({ ...formData, seuilMinimum: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Unité</label>
                  <input
                    type="text"
                    value={formData.unite}
                    onChange={(e) => setFormData({ ...formData, unite: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                  rows="3"
                />
              </div>
              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="px-6 py-2 border rounded-lg"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  {editingProduct ? 'Modifier' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;

