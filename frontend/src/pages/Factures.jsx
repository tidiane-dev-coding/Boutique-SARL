import { useEffect, useState } from 'react';
import { factureService } from '../services/factureService';
import { clientService } from '../services/clientService';
import { productService } from '../services/productService';
import toast from 'react-hot-toast';
import { formatCurrency } from '../utils/currency';

const Factures = () => {
  const [factures, setFactures] = useState([]);
  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedFacture, setSelectedFacture] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    client: '',
    articles: [{ product: '', quantite: '', prixUnitaire: '' }],
    dateFacture: new Date().toISOString().split('T')[0],
    dateEcheance: '',
    notes: ''
  });
  const [paymentData, setPaymentData] = useState({
    montantPaye: '',
    modePaiement: 'especes',
    notes: ''
  });

  useEffect(() => {
    loadFactures();
    loadClients();
    loadProducts();
  }, []);

  const loadFactures = async () => {
    try {
      setLoading(true);
      const response = await factureService.getAll();
      if (response.data.success) {
        setFactures(response.data.data);
      }
    } catch (error) {
      toast.error('Erreur lors du chargement des factures');
    } finally {
      setLoading(false);
    }
  };

  const loadClients = async () => {
    try {
      const response = await clientService.getAll();
      if (response.data.success) {
        setClients(response.data.data);
      }
    } catch (error) {
      console.error('Error loading clients');
    }
  };

  const loadProducts = async () => {
    try {
      const response = await productService.getAll();
      if (response.data.success) {
        setProducts(response.data.data);
      }
    } catch (error) {
      console.error('Error loading products');
    }
  };

  const handleAddArticle = () => {
    setFormData({
      ...formData,
      articles: [...formData.articles, { product: '', quantite: '', prixUnitaire: '' }]
    });
  };

  const handleArticleChange = (index, field, value) => {
    const newArticles = [...formData.articles];
    newArticles[index][field] = value;
    
    // Auto-fill price when product is selected
    if (field === 'product') {
      const product = products.find(p => p._id === value);
      if (product) {
        newArticles[index].prixUnitaire = product.prixVente;
      }
    }
    
    setFormData({ ...formData, articles: newArticles });
  };

  const handleRemoveArticle = (index) => {
    const newArticles = formData.articles.filter((_, i) => i !== index);
    setFormData({ ...formData, articles: newArticles });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Check if shop is selected (for admin users)
      const selectedShopId = localStorage.getItem('selectedShopId');
      if (!selectedShopId) {
        toast.error('Veuillez sélectionner une boutique dans le menu latéral');
        return;
      }

      // Validate articles
      const articlesData = formData.articles
        .filter(a => a.product && a.quantite && a.prixUnitaire)
        .map(a => ({
          product: a.product,
          quantite: parseFloat(a.quantite),
          prixUnitaire: parseFloat(a.prixUnitaire)
        }));

      if (articlesData.length === 0) {
        toast.error('Veuillez ajouter au moins un article valide');
        return;
      }

      const data = {
        ...formData,
        articles: articlesData,
        dateFacture: formData.dateFacture || new Date().toISOString().split('T')[0]
      };

      await factureService.create(data);
      toast.success('Facture créée avec succès');
      setShowModal(false);
      resetForm();
      loadFactures();
      loadClients();
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.response?.data?.error || 'Erreur lors de la création de la facture';
      toast.error(errorMessage);
      console.error('Error creating facture:', error);
    }
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    try {
      await factureService.updatePayment(selectedFacture._id, {
        montantPaye: parseFloat(paymentData.montantPaye),
        modePaiement: paymentData.modePaiement,
        notes: paymentData.notes
      });
      toast.success('Paiement enregistré');
      setShowPaymentModal(false);
      setPaymentData({ montantPaye: '', modePaiement: 'especes', notes: '' });
      loadFactures();
      loadClients();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors du paiement');
    }
  };

  const handleDownloadPDF = async (facture) => {
    try {
      const response = await factureService.getPDF(facture._id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `facture-${facture.numero}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('PDF téléchargé');
    } catch (error) {
      toast.error('Erreur lors du téléchargement');
    }
  };

  const handleEditFacture = (facture) => {
    setSelectedFacture(facture);
    setIsEditing(true);
    setFormData({
      client: facture.client._id,
      articles: facture.articles.map(a => ({
        product: a.product._id,
        quantite: a.quantite,
        prixUnitaire: a.prixUnitaire
      })),
      dateFacture: facture.dateFacture.split('T')[0],
      dateEcheance: facture.dateEcheance ? facture.dateEcheance.split('T')[0] : '',
      notes: facture.notes || ''
    });
    setShowEditModal(true);
  };

  const handleUpdateFacture = async (e) => {
    e.preventDefault();
    try {
      const articlesData = formData.articles
        .filter(a => a.product && a.quantite && a.prixUnitaire)
        .map(a => ({
          product: a.product,
          quantite: parseFloat(a.quantite),
          prixUnitaire: parseFloat(a.prixUnitaire)
        }));

      if (articlesData.length === 0) {
        toast.error('Veuillez ajouter au moins un article valide');
        return;
      }

      const data = {
        ...formData,
        articles: articlesData,
        dateFacture: formData.dateFacture || new Date().toISOString().split('T')[0]
      };

      await factureService.update(selectedFacture._id, data);
      toast.success('Facture modifiée avec succès');
      setShowEditModal(false);
      setIsEditing(false);
      resetForm();
      loadFactures();
      loadClients();
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.response?.data?.error || 'Erreur lors de la modification de la facture';
      toast.error(errorMessage);
      console.error('Error updating facture:', error);
    }
  };

  const handleDeleteFacture = async (facture) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer la facture ${facture.numero} ?`)) {
      try {
        await factureService.delete(facture._id);
        toast.success('Facture supprimée avec succès');
        loadFactures();
        loadClients();
      } catch (error) {
        const errorMessage = error.response?.data?.message || error.response?.data?.error || 'Erreur lors de la suppression de la facture';
        toast.error(errorMessage);
        console.error('Error deleting facture:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      client: '',
      articles: [{ product: '', quantite: '', prixUnitaire: '' }],
      dateFacture: new Date().toISOString().split('T')[0],
      dateEcheance: '',
      notes: ''
    });
  };

  const calculateTotal = () => {
    return formData.articles.reduce((sum, article) => {
      if (article.product && article.quantite && article.prixUnitaire) {
        return sum + (parseFloat(article.quantite) * parseFloat(article.prixUnitaire));
      }
      return sum;
    }, 0);
  };

  return (
    <div className="space-y-4 lg:space-y-6 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">Factures</h1>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="bg-blue-600 text-white px-4 py-2 lg:px-6 lg:py-2 rounded-lg hover:bg-blue-700 text-sm lg:text-base w-full sm:w-auto"
        >
          + Nouvelle facture
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">Chargement...</div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">N°</th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Client</th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payé</th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {factures.map((facture) => (
                <tr key={facture._id}>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4 font-medium break-words">{facture.numero}</td>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4 break-words min-w-[120px]">
                    {facture.client?.prenom} {facture.client?.nom}
                  </td>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4 break-words text-sm">
                    {new Date(facture.dateFacture).toLocaleDateString('fr-FR')}
                  </td>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4 break-words text-sm">{formatCurrency(facture.montantTotal)}</td>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4 break-words text-sm">{formatCurrency(facture.montantPaye)}</td>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4">
                    <button
                      onClick={() => {
                        setSelectedFacture(facture);
                        if (facture.statut === 'paye') {
                          // Si payé, on peut voir les détails ou ajouter un paiement si besoin
                          setShowPaymentModal(true);
                        } else {
                          // Si non payé ou partiel, on peut enregistrer un paiement
                          setShowPaymentModal(true);
                        }
                      }}
                      className={`px-2 py-1 rounded text-xs cursor-pointer hover:opacity-80 transition-opacity ${
                        facture.statut === 'paye' ? 'bg-green-100 text-green-800 hover:bg-green-200' :
                        facture.statut === 'partiel' ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200' :
                        'bg-red-100 text-red-800 hover:bg-red-200'
                      }`}
                    >
                      {facture.statut === 'paye' ? 'Payé' :
                       facture.statut === 'partiel' ? 'Partiel' : 'Non payé'}
                    </button>
                  </td>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4">
                    <div className="flex flex-col sm:flex-row gap-1 sm:gap-2">
                      <button
                        onClick={() => handleDownloadPDF(facture)}
                        className="text-blue-600 hover:underline text-xs sm:text-sm"
                      >
                        PDF
                      </button>
                      <button
                        onClick={() => handleEditFacture(facture)}
                        className="text-amber-600 hover:underline text-xs sm:text-sm"
                      >
                        Modifier
                      </button>
                      <button
                        onClick={() => handleDeleteFacture(facture)}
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

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-[100] p-4 lg:pl-80" style={{ zIndex: 9999 }}>
          <div className="bg-white rounded-lg shadow-2xl p-4 lg:p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto border-2 border-gray-300">
            <h2 className="text-2xl font-bold mb-4">Nouvelle facture</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Client *</label>
                  <select
                    required
                    value={formData.client}
                    onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  >
                    <option value="">Sélectionner un client</option>
                    {clients.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.prenom} {c.nom}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Date facture</label>
                  <input
                    type="date"
                    value={formData.dateFacture}
                    onChange={(e) => setFormData({ ...formData, dateFacture: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium">Articles *</label>
                  <button
                    type="button"
                    onClick={handleAddArticle}
                    className="text-blue-600 hover:underline"
                  >
                    + Ajouter
                  </button>
                </div>
                {formData.articles.map((article, index) => (
                  <div key={index} className="grid grid-cols-1 sm:grid-cols-12 gap-2 mb-2">
                    <select
                      required
                      value={article.product}
                      onChange={(e) => handleArticleChange(index, 'product', e.target.value)}
                      className="col-span-12 sm:col-span-5 px-4 py-2 border rounded-lg text-sm"
                    >
                      <option value="">Produit</option>
                      {products.map((p) => (
                        <option key={p._id} value={p._id}>
                          {p.nom} (Stock: {p.stockActuel})
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      step="0.01"
                      required
                      placeholder="Qté"
                      value={article.quantite}
                      onChange={(e) => handleArticleChange(index, 'quantite', e.target.value)}
                      className="col-span-6 sm:col-span-2 px-4 py-2 border rounded-lg text-sm"
                    />
                    <input
                      type="number"
                      step="0.01"
                      required
                      placeholder="Prix unit."
                      value={article.prixUnitaire}
                      onChange={(e) => handleArticleChange(index, 'prixUnitaire', e.target.value)}
                      className="col-span-6 sm:col-span-2 px-4 py-2 border rounded-lg text-sm"
                    />
                    <div className="col-span-12 sm:col-span-2 px-4 py-2 text-right text-sm">
                      {formatCurrency((parseFloat(article.quantite || 0) * parseFloat(article.prixUnitaire || 0)))}
                    </div>
                    {formData.articles.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveArticle(index)}
                        className="col-span-1 text-red-600"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
                <div className="mt-4 text-right font-bold text-lg">
                  Total: {formatCurrency(calculateTotal())}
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
                  Créer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && selectedFacture && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-[100] p-4 lg:pl-80" style={{ zIndex: 9999 }}>
          <div className="bg-white rounded-lg shadow-2xl p-4 lg:p-6 w-full max-w-md border-2 border-gray-300">
            <h2 className="text-2xl font-bold mb-4">
              {selectedFacture.statut === 'paye' && selectedFacture.montantRestant === 0 
                ? 'Détails du paiement' 
                : 'Enregistrer un paiement'}
            </h2>
            <div className="mb-4 p-4 bg-gray-50 rounded">
              <p className="font-semibold">Total: {formatCurrency(selectedFacture.montantTotal)}</p>
              <p className="text-green-600">Payé: {formatCurrency(selectedFacture.montantPaye)}</p>
              <p className={selectedFacture.montantTotal - selectedFacture.montantPaye > 0 ? 'text-red-600' : 'text-green-600'}>
                Reste: {formatCurrency(selectedFacture.montantTotal - selectedFacture.montantPaye)}
              </p>
            </div>
            {selectedFacture.statut === 'paye' && selectedFacture.montantRestant === 0 ? (
              <div className="space-y-4">
                <div className="p-4 bg-green-50 rounded-lg">
                  <p className="text-green-800 font-semibold">✓ Facture entièrement payée</p>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowPaymentModal(false)}
                    className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                  >
                    Fermer
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handlePayment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Montant *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  max={selectedFacture.montantTotal - selectedFacture.montantPaye}
                  value={paymentData.montantPaye}
                  onChange={(e) => setPaymentData({ ...paymentData, montantPaye: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                  placeholder={`Maximum: ${formatCurrency(selectedFacture.montantTotal - selectedFacture.montantPaye)}`}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Mode de paiement</label>
                <select
                  value={paymentData.modePaiement}
                  onChange={(e) => setPaymentData({ ...paymentData, modePaiement: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                >
                  <option value="especes">Espèces</option>
                  <option value="cheque">Chèque</option>
                  <option value="virement">Virement</option>
                  <option value="carte">Carte</option>
                  <option value="orange_money">Orange Money</option>
                  <option value="mobile_money">Mobile Money</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Notes</label>
                <textarea
                  value={paymentData.notes}
                  onChange={(e) => setPaymentData({ ...paymentData, notes: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                  rows="3"
                  placeholder="Notes optionnelles sur le paiement..."
                />
              </div>
              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="px-6 py-2 border rounded-lg"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  Enregistrer
                </button>
              </div>
            </form>
            )}
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && selectedFacture && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-[100] p-4 lg:pl-80" style={{ zIndex: 9999 }}>
          <div className="bg-white rounded-lg shadow-2xl p-4 lg:p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto border-2 border-gray-300">
            <h2 className="text-2xl font-bold mb-4">Modifier la facture {selectedFacture.numero}</h2>
            <form onSubmit={handleUpdateFacture} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Client *</label>
                  <select
                    required
                    value={formData.client}
                    onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  >
                    <option value="">Sélectionner un client</option>
                    {clients.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.prenom} {c.nom}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Date facture</label>
                  <input
                    type="date"
                    value={formData.dateFacture}
                    onChange={(e) => setFormData({ ...formData, dateFacture: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium">Articles *</label>
                  <button
                    type="button"
                    onClick={handleAddArticle}
                    className="text-blue-600 hover:underline"
                  >
                    + Ajouter
                  </button>
                </div>
                {formData.articles.map((article, index) => (
                  <div key={index} className="grid grid-cols-1 sm:grid-cols-12 gap-2 mb-2">
                    <select
                      required
                      value={article.product}
                      onChange={(e) => handleArticleChange(index, 'product', e.target.value)}
                      className="col-span-12 sm:col-span-5 px-4 py-2 border rounded-lg text-sm"
                    >
                      <option value="">Produit</option>
                      {products.map((p) => (
                        <option key={p._id} value={p._id}>
                          {p.nom} (Stock: {p.stockActuel})
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      step="0.01"
                      required
                      placeholder="Qté"
                      value={article.quantite}
                      onChange={(e) => handleArticleChange(index, 'quantite', e.target.value)}
                      className="col-span-6 sm:col-span-2 px-4 py-2 border rounded-lg text-sm"
                    />
                    <input
                      type="number"
                      step="0.01"
                      required
                      placeholder="Prix unit."
                      value={article.prixUnitaire}
                      onChange={(e) => handleArticleChange(index, 'prixUnitaire', e.target.value)}
                      className="col-span-6 sm:col-span-2 px-4 py-2 border rounded-lg text-sm"
                    />
                    <div className="col-span-12 sm:col-span-2 px-4 py-2 text-right text-sm">
                      {formatCurrency((parseFloat(article.quantite || 0) * parseFloat(article.prixUnitaire || 0)))}
                    </div>
                    {formData.articles.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveArticle(index)}
                        className="col-span-1 text-red-600"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
                <div className="mt-4 text-right font-bold text-lg">
                  Total: {formatCurrency(calculateTotal())}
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
                  onClick={() => {
                    setShowEditModal(false);
                    setIsEditing(false);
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
                  Modifier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Factures;

