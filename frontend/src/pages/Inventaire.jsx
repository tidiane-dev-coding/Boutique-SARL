import { useEffect, useState } from 'react';
import { inventaireService } from '../services/inventaireService';
import toast from 'react-hot-toast';
import { formatCurrency } from '../utils/currency';

const Inventaire = () => {
  const [inventaires, setInventaires] = useState([]);
  const [currentStock, setCurrentStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedInventaire, setSelectedInventaire] = useState(null);
  const [searchProduct, setSearchProduct] = useState('');
  const [showOnlyEcart, setShowOnlyEcart] = useState(false);
  const [dateFilter, setDateFilter] = useState({
    startDate: '',
    endDate: ''
  });
  const [formData, setFormData] = useState({
    dateInventaire: new Date().toISOString().split('T')[0],
    notes: ''
  });

  useEffect(() => {
    loadInventaires();
    loadCurrentStock();
  }, [dateFilter]);

  const loadInventaires = async () => {
    try {
      setLoading(true);
      const params = {};
      if (dateFilter.startDate) params.startDate = dateFilter.startDate;
      if (dateFilter.endDate) params.endDate = dateFilter.endDate;
      const response = await inventaireService.getAll(params);
      if (response.data.success) {
        setInventaires(response.data.data);
      }
    } catch (error) {
      toast.error('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  const loadCurrentStock = async () => {
    try {
      const response = await inventaireService.getCurrentStock();
      if (response.data.success) {
        setCurrentStock(response.data.data);
      }
    } catch (error) {
      console.error('Error loading current stock');
    }
  };

  const handleStockChange = (index, value) => {
    const newStock = [...currentStock];
    newStock[index].stockReel = parseFloat(value) || 0;
    newStock[index].ecart = newStock[index].stockReel - newStock[index].stockTheorique;
    setCurrentStock(newStock);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const produits = currentStock.map(item => ({
        product: item.product._id,
        stockTheorique: item.stockTheorique,
        stockReel: item.stockReel,
        ecart: item.ecart
      }));

      await inventaireService.create({
        ...formData,
        produits
      });
      toast.success('Inventaire créé');
      setShowModal(false);
      loadInventaires();
      loadCurrentStock();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur');
    }
  };

  const handleViewDetail = (inventaire) => {
    setSelectedInventaire(inventaire);
    setShowDetailModal(true);
  };

  const copyTheoreticalToReal = () => {
    const newStock = currentStock.map(item => ({
      ...item,
      stockReel: item.stockTheorique,
      ecart: 0
    }));
    setCurrentStock(newStock);
    toast.success('Stock théorique copié vers stock réel');
  };

  const filteredStock = currentStock.filter(item => {
    const matchesSearch = item.product.nom.toLowerCase().includes(searchProduct.toLowerCase()) ||
                         item.product.categorie.toLowerCase().includes(searchProduct.toLowerCase());
    const hasEcart = showOnlyEcart ? item.ecart !== 0 : true;
    return matchesSearch && hasEcart;
  });

  const calculateStats = () => {
    if (!selectedInventaire) return null;
    const totalEcart = selectedInventaire.produits.reduce((sum, p) => sum + p.ecart, 0);
    const totalManquant = selectedInventaire.produits
      .filter(p => p.ecart < 0)
      .reduce((sum, p) => sum + Math.abs(p.ecart), 0);
    const totalSurplus = selectedInventaire.produits
      .filter(p => p.ecart > 0)
      .reduce((sum, p) => sum + p.ecart, 0);
    const valeurEcart = selectedInventaire.produits.reduce((sum, p) => {
      return sum + (p.ecart * (p.product?.prixAchat || 0));
    }, 0);
    return { totalEcart, totalManquant, totalSurplus, valeurEcart };
  };

  return (
    <div className="space-y-4 lg:space-y-6 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">Inventaire</h1>
        <button
          onClick={() => {
            loadCurrentStock();
            setShowModal(true);
          }}
          className="bg-blue-600 text-white px-4 py-2 lg:px-6 lg:py-2 rounded-lg hover:bg-blue-700 text-sm lg:text-base w-full sm:w-auto"
        >
          + Nouvel inventaire
        </button>
      </div>

      {/* Filtres */}
      <div className="bg-white p-4 rounded-lg shadow space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="date"
            placeholder="Date début"
            value={dateFilter.startDate}
            onChange={(e) => setDateFilter({ ...dateFilter, startDate: e.target.value })}
            className="px-4 py-2 border rounded-lg text-sm"
          />
          <input
            type="date"
            placeholder="Date fin"
            value={dateFilter.endDate}
            onChange={(e) => setDateFilter({ ...dateFilter, endDate: e.target.value })}
            className="px-4 py-2 border rounded-lg text-sm"
          />
          <button
            onClick={() => setDateFilter({ startDate: '', endDate: '' })}
            className="px-4 py-2 border rounded-lg text-sm hover:bg-gray-50"
          >
            Réinitialiser
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">Chargement...</div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Valeur totale</th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Produits</th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {inventaires.map((inventaire) => (
                <tr key={inventaire._id}>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4 break-words text-sm">
                    {new Date(inventaire.dateInventaire).toLocaleDateString('fr-FR')}
                  </td>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4 break-words text-sm">{formatCurrency(inventaire.valeurTotale)}</td>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4 break-words">{inventaire.produits.length} produits</td>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4">
                    <button
                      onClick={() => handleViewDetail(inventaire)}
                      className="text-blue-600 hover:underline text-sm"
                    >
                      Voir détail
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-[100] p-4 lg:pl-80" style={{ zIndex: 9999 }}>
          <div className="bg-white rounded-lg shadow-2xl p-4 lg:p-6 w-full max-w-6xl max-h-[90vh] overflow-y-auto border-2 border-gray-300">
            <h2 className="text-2xl font-bold mb-4">Nouvel inventaire</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Date inventaire</label>
                  <input
                    type="date"
                    value={formData.dateInventaire}
                    onChange={(e) => setFormData({ ...formData, dateInventaire: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
              </div>

              <div>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-2">
                  <label className="block text-sm font-medium">Stock des produits</label>
                  <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                    <input
                      type="text"
                      placeholder="Rechercher un produit..."
                      value={searchProduct}
                      onChange={(e) => setSearchProduct(e.target.value)}
                      className="px-3 py-1 border rounded text-sm"
                    />
                    <label className="flex items-center gap-2 px-3 py-1 border rounded cursor-pointer hover:bg-gray-50 text-sm">
                      <input
                        type="checkbox"
                        checked={showOnlyEcart}
                        onChange={(e) => setShowOnlyEcart(e.target.checked)}
                        className="w-4 h-4"
                      />
                      <span>Écarts uniquement</span>
                    </label>
                    <button
                      type="button"
                      onClick={copyTheoreticalToReal}
                      className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded text-sm"
                      title="Copier le stock théorique vers le stock réel"
                    >
                      📋 Copier théorique
                    </button>
                  </div>
                </div>
                <div className="max-h-96 overflow-y-auto border rounded-lg">
                  <table className="min-w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium">Produit</th>
                        <th className="px-4 py-2 text-left text-xs font-medium">Stock théorique</th>
                        <th className="px-4 py-2 text-left text-xs font-medium">Stock réel</th>
                        <th className="px-4 py-2 text-left text-xs font-medium">Écart</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStock.map((item, index) => {
                        const originalIndex = currentStock.findIndex(s => s.product._id === item.product._id);
                        return (
                        <tr key={item.product._id} className={`border-b ${item.ecart !== 0 ? 'bg-yellow-50' : ''}`}>
                          <td className="px-4 py-2 font-medium">{item.product.nom}</td>
                          <td className="px-4 py-2">{item.stockTheorique}</td>
                          <td className="px-4 py-2">
                            <input
                              type="number"
                              value={item.stockReel}
                              onChange={(e) => handleStockChange(originalIndex, e.target.value)}
                              className="w-20 px-2 py-1 border rounded"
                              min="0"
                            />
                          </td>
                          <td className="px-4 py-2">
                            <span className={`font-bold ${item.ecart > 0 ? 'text-green-600' : item.ecart < 0 ? 'text-red-600' : 'text-gray-600'}`}>
                              {item.ecart > 0 ? '+' : ''}{item.ecart}
                            </span>
                          </td>
                        </tr>
                      );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                  rows="3"
                />
              </div>

              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-6 py-2 border rounded-lg"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Créer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Détail Inventaire */}
      {showDetailModal && selectedInventaire && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-[100] p-4 lg:pl-80" style={{ zIndex: 9999 }}>
          <div className="bg-white rounded-lg shadow-2xl p-6 lg:p-8 w-full max-w-6xl max-h-[90vh] overflow-y-auto border-2 border-gray-300">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
                  Détail de l'inventaire
                </h2>
                <p className="text-gray-600">
                  Date: {new Date(selectedInventaire.dateInventaire).toLocaleDateString('fr-FR')}
                </p>
                <p className="text-gray-600">
                  Créé par: {selectedInventaire.createdBy?.nom || 'N/A'}
                </p>
              </div>
              <button
                onClick={() => {
                  setShowDetailModal(false);
                  setSelectedInventaire(null);
                }}
                className="text-gray-500 hover:text-gray-700 text-3xl font-bold w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100"
              >
                ×
              </button>
            </div>

            {/* Statistiques */}
            {(() => {
              const stats = calculateStats();
              if (!stats) return null;
              return (
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <p className="text-sm text-gray-600">Valeur totale</p>
                    <p className="text-xl font-bold text-blue-700">{formatCurrency(selectedInventaire.valeurTotale)}</p>
                  </div>
                  <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                    <p className="text-sm text-gray-600">Total manquant</p>
                    <p className="text-xl font-bold text-red-700">-{stats.totalManquant} unités</p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <p className="text-sm text-gray-600">Total surplus</p>
                    <p className="text-xl font-bold text-green-700">+{stats.totalSurplus} unités</p>
                  </div>
                  <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                    <p className="text-sm text-gray-600">Valeur écart</p>
                    <p className={`text-xl font-bold ${stats.valeurEcart < 0 ? 'text-red-700' : stats.valeurEcart > 0 ? 'text-green-700' : 'text-gray-700'}`}>
                      {formatCurrency(Math.abs(stats.valeurEcart))}
                    </p>
                  </div>
                </div>
              );
            })()}

            {/* Notes */}
            {selectedInventaire.notes && (
              <div className="bg-gray-50 p-4 rounded-lg mb-6">
                <p className="text-sm font-medium text-gray-700 mb-1">Notes:</p>
                <p className="text-gray-600">{selectedInventaire.notes}</p>
              </div>
            )}

            {/* Liste des produits */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-3">
                Produits ({selectedInventaire.produits.length})
              </h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Produit</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Catégorie</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Stock théorique</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Stock réel</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Écart</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Valeur stock</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {selectedInventaire.produits.map((item) => (
                      <tr key={item.product._id || item.product} className={item.ecart !== 0 ? 'bg-yellow-50' : ''}>
                        <td className="px-4 py-2 text-sm font-medium">
                          {item.product?.nom || 'Produit supprimé'}
                        </td>
                        <td className="px-4 py-2 text-sm text-gray-600">
                          {item.product?.categorie || '-'}
                        </td>
                        <td className="px-4 py-2 text-sm">{item.stockTheorique}</td>
                        <td className="px-4 py-2 text-sm font-medium">{item.stockReel}</td>
                        <td className="px-4 py-2 text-sm">
                          <span className={`font-bold ${item.ecart > 0 ? 'text-green-600' : item.ecart < 0 ? 'text-red-600' : 'text-gray-600'}`}>
                            {item.ecart > 0 ? '+' : ''}{item.ecart}
                          </span>
                        </td>
                        <td className="px-4 py-2 text-sm">{formatCurrency(item.valeurStock)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventaire;

