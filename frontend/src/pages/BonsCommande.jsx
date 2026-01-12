import { useEffect, useState } from 'react';
import { bonCommandeService } from '../services/bonCommandeService';
import { fournisseurService } from '../services/fournisseurService';
import { productService } from '../services/productService';
import toast from 'react-hot-toast';
import { formatCurrency } from '../utils/currency';

const BonsCommande = () => {
  const [bons, setBons] = useState([]);
  const [fournisseurs, setFournisseurs] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    fournisseur: '',
    articles: [{ product: '', quantite: '', prixUnitaire: '' }],
    dateCommande: new Date().toISOString().split('T')[0],
    dateLivraisonPrevue: '',
    notes: ''
  });

  useEffect(() => {
    loadBons();
    loadFournisseurs();
    loadProducts();
  }, []);

  const loadBons = async () => {
    try {
      setLoading(true);
      const response = await bonCommandeService.getAll();
      if (response.data.success) {
        setBons(response.data.data);
      }
    } catch (error) {
      toast.error('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  const loadFournisseurs = async () => {
    try {
      const response = await fournisseurService.getAll();
      if (response.data.success) {
        setFournisseurs(response.data.data);
      }
    } catch (error) {
      console.error('Error loading fournisseurs');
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const articlesData = formData.articles
        .filter(a => a.product && a.quantite)
        .map(a => ({
          product: a.product,
          quantite: parseFloat(a.quantite),
          prixUnitaire: parseFloat(a.prixUnitaire)
        }));

      await bonCommandeService.create({
        ...formData,
        articles: articlesData
      });
      toast.success('Bon de commande créé');
      setShowModal(false);
      resetForm();
      loadBons();
      loadFournisseurs();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur');
    }
  };

  const handleStatusChange = async (id, statut) => {
    try {
      await bonCommandeService.updateStatus(id, { statut });
      toast.success('Statut mis à jour');
      loadBons();
    } catch (error) {
      toast.error('Erreur');
    }
  };

  const handleDownloadPDF = async (bon) => {
    try {
      const response = await bonCommandeService.getPDF(bon._id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `bon-commande-${bon.numero}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('PDF téléchargé');
    } catch (error) {
      toast.error('Erreur');
    }
  };

  const resetForm = () => {
    setFormData({
      fournisseur: '',
      articles: [{ product: '', quantite: '', prixUnitaire: '' }],
      dateCommande: new Date().toISOString().split('T')[0],
      dateLivraisonPrevue: '',
      notes: ''
    });
  };

  return (
    <div className="space-y-4 lg:space-y-6 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">Bons de Commande</h1>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="bg-blue-600 text-white px-4 py-2 lg:px-6 lg:py-2 rounded-lg hover:bg-blue-700 text-sm lg:text-base w-full sm:w-auto"
        >
          + Nouveau bon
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
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fournisseur</th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {bons.map((bon) => (
                <tr key={bon._id}>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4 font-medium break-words">{bon.numero}</td>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4 break-words min-w-[120px]">{bon.fournisseur?.nom}</td>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4 break-words text-sm">
                    {new Date(bon.dateCommande).toLocaleDateString('fr-FR')}
                  </td>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4 break-words text-sm">{formatCurrency(bon.montantTotal)}</td>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4">
                    <select
                      value={bon.statut}
                      onChange={(e) => handleStatusChange(bon._id, e.target.value)}
                      className="px-2 py-1 border rounded text-xs w-full sm:w-auto"
                    >
                      <option value="en_attente">En attente</option>
                      <option value="confirme">Confirmé</option>
                      <option value="livre">Livré</option>
                      <option value="annule">Annulé</option>
                    </select>
                  </td>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4">
                    <button
                      onClick={() => handleDownloadPDF(bon)}
                      className="text-blue-600 hover:underline text-xs sm:text-sm"
                    >
                      PDF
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
          <div className="bg-white rounded-lg shadow-2xl p-4 lg:p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto border-2 border-gray-300">
            <h2 className="text-2xl font-bold mb-4">Nouveau bon de commande</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Fournisseur *</label>
                  <select
                    required
                    value={formData.fournisseur}
                    onChange={(e) => setFormData({ ...formData, fournisseur: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  >
                    <option value="">Sélectionner</option>
                    {fournisseurs.map((f) => (
                      <option key={f._id} value={f._id}>{f.nom}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Date commande</label>
                  <input
                    type="date"
                    value={formData.dateCommande}
                    onChange={(e) => setFormData({ ...formData, dateCommande: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium">Articles *</label>
                  <button
                    type="button"
                    onClick={() => setFormData({
                      ...formData,
                      articles: [...formData.articles, { product: '', quantite: '', prixUnitaire: '' }]
                    })}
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
                      onChange={(e) => {
                        const newArticles = [...formData.articles];
                        newArticles[index].product = e.target.value;
                        setFormData({ ...formData, articles: newArticles });
                      }}
                      className="col-span-12 sm:col-span-5 px-4 py-2 border rounded-lg text-sm"
                    >
                      <option value="">Produit</option>
                      {products.map((p) => (
                        <option key={p._id} value={p._id}>{p.nom}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      step="0.01"
                      required
                      placeholder="Qté"
                      value={article.quantite}
                      onChange={(e) => {
                        const newArticles = [...formData.articles];
                        newArticles[index].quantite = e.target.value;
                        setFormData({ ...formData, articles: newArticles });
                      }}
                      className="col-span-6 sm:col-span-2 px-4 py-2 border rounded-lg text-sm"
                    />
                    <input
                      type="number"
                      step="0.01"
                      required
                      placeholder="Prix unit."
                      value={article.prixUnitaire}
                      onChange={(e) => {
                        const newArticles = [...formData.articles];
                        newArticles[index].prixUnitaire = e.target.value;
                        setFormData({ ...formData, articles: newArticles });
                      }}
                      className="col-span-6 sm:col-span-2 px-4 py-2 border rounded-lg text-sm"
                    />
                    <div className="col-span-12 sm:col-span-2 px-4 py-2 text-right text-sm">
                      {formatCurrency((parseFloat(article.quantite || 0) * parseFloat(article.prixUnitaire || 0)))}
                    </div>
                    {formData.articles.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const newArticles = formData.articles.filter((_, i) => i !== index);
                          setFormData({ ...formData, articles: newArticles });
                        }}
                        className="col-span-1 text-red-600"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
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
    </div>
  );
};

export default BonsCommande;

