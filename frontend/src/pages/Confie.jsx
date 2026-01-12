import { useEffect, useState } from 'react';
import { confieService } from '../services/confieService';
import toast from 'react-hot-toast';
import { formatCurrency } from '../utils/currency';

const Confie = () => {
  const [confies, setConfies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showVersementModal, setShowVersementModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedConfie, setSelectedConfie] = useState(null);
  const [expandedConfie, setExpandedConfie] = useState(null);
  const [formData, setFormData] = useState({
    montantConfie: '',
    dateConfie: new Date().toISOString().split('T')[0],
    beneficiaire: '',
    motif: ''
  });
  const [versementData, setVersementData] = useState({
    montant: '',
    notes: ''
  });

  useEffect(() => {
    loadConfies();
  }, []);

  const loadConfies = async () => {
    try {
      setLoading(true);
      const response = await confieService.getAll();
      if (response.data.success) {
        setConfies(response.data.data);
      }
    } catch (error) {
      toast.error('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await confieService.create({
        ...formData,
        montantConfie: parseFloat(formData.montantConfie)
      });
      toast.success('Confié créé');
      setShowModal(false);
      resetForm();
      loadConfies();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur');
    }
  };

  const handleVersement = async (e) => {
    e.preventDefault();
    try {
      await confieService.addVersement(selectedConfie._id, {
        montant: parseFloat(versementData.montant),
        notes: versementData.notes
      });
      toast.success('Versement enregistré');
      setShowVersementModal(false);
      setVersementData({ montant: '', notes: '' });
      loadConfies();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur');
    }
  };

  const handleEditConfie = (confie) => {
    setSelectedConfie(confie);
    setIsEditing(true);
    setFormData({
      montantConfie: confie.montantConfie,
      dateConfie: confie.dateConfie ? confie.dateConfie.split('T')[0] : new Date().toISOString().split('T')[0],
      beneficiaire: confie.beneficiaire,
      motif: confie.motif || ''
    });
    setShowEditModal(true);
  };

  const handleUpdateConfie = async (e) => {
    e.preventDefault();
    try {
      await confieService.update(selectedConfie._id, {
        ...formData,
        montantConfie: parseFloat(formData.montantConfie)
      });
      toast.success('Confié modifié');
      setShowEditModal(false);
      setIsEditing(false);
      resetForm();
      loadConfies();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de la modification');
    }
  };

  const handleDeleteConfie = async (confie) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer ce confié (${confie._id.slice(-6)}) ?`)) return;
    try {
      await confieService.delete(confie._id);
      toast.success('Confié supprimé');
      loadConfies();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  const resetForm = () => {
    setFormData({
      montantConfie: '',
      dateConfie: new Date().toISOString().split('T')[0],
      beneficiaire: '',
      motif: ''
    });
  };

  const handleDownloadReceipt = async (confieId, versementIndex) => {
    try {
      const response = await confieService.generateVersementPDF(confieId, versementIndex);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `recu-versement-${confieId.slice(-6)}-${versementIndex + 1}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Reçu téléchargé avec succès');
    } catch (error) {
      toast.error('Erreur lors du téléchargement du reçu');
    }
  };


  return (
    <div className="space-y-4 lg:space-y-6 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">Confié / Versement</h1>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="bg-blue-600 text-white px-4 py-2 lg:px-6 lg:py-2 rounded-lg hover:bg-blue-700 text-sm lg:text-base w-full sm:w-auto"
        >
          + Nouveau confié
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
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"></th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bénéficiaire</th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Montant confié</th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Versements</th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Solde restant</th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {confies.map((confie) => {
                const totalVersements = confie.versements?.reduce((sum, v) => sum + v.montant, 0) || 0;
                const isExpanded = expandedConfie === confie._id;
                return (
                  <>
                    <tr key={confie._id} className="hover:bg-gray-50">
                      <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4">
                        {confie.versements && confie.versements.length > 0 && (
                          <button
                            onClick={() => setExpandedConfie(isExpanded ? null : confie._id)}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            {isExpanded ? '▼' : '▶'}
                          </button>
                        )}
                      </td>
                      <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4 break-words text-sm">
                        {new Date(confie.dateConfie).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4 font-medium break-words min-w-[120px]">{confie.beneficiaire}</td>
                      <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4 break-words text-sm">{formatCurrency(confie.montantConfie)}</td>
                      <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4 break-words text-sm">{formatCurrency(totalVersements)}</td>
                      <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4 break-words text-sm">
                        <span className={confie.soldeRestant > 0 ? 'text-red-600 font-bold' : 'text-green-600'}>
                          {formatCurrency(confie.soldeRestant)}
                        </span>
                      </td>
                      <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4">
                        <span className={`px-2 py-1 rounded text-xs ${
                          confie.statut === 'rembourse' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {confie.statut === 'rembourse' ? 'Remboursé' : 'En cours'}
                        </span>
                      </td>
                      <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4">
                        <div className="flex flex-col sm:flex-row gap-1 sm:gap-2">
                          {confie.statut !== 'rembourse' && (
                            <button
                              onClick={() => {
                                setSelectedConfie(confie);
                                setShowVersementModal(true);
                              }}
                              className="text-green-600 hover:underline text-xs sm:text-sm"
                            >
                              Versement
                            </button>
                          )}
                          <button
                            onClick={() => handleEditConfie(confie)}
                            className="text-amber-600 hover:underline text-xs sm:text-sm"
                          >
                            Modifier
                          </button>
                          <button
                            onClick={() => handleDeleteConfie(confie)}
                            className="text-red-600 hover:underline text-xs sm:text-sm"
                          >
                            Supprimer
                          </button>
                        </div>
                      </td>
                    </tr>
                    {isExpanded && confie.versements && confie.versements.length > 0 && (
                      <tr>
                        <td colSpan="8" className="px-2 sm:px-4 lg:px-6 py-4 bg-gray-50">
                          <div className="space-y-2">
                            <h4 className="font-semibold text-sm mb-2">Détails des versements :</h4>
                            <div className="overflow-x-auto">
                              <table className="min-w-full text-sm">
                                <thead>
                                  <tr className="bg-gray-100">
                                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-700">Date</th>
                                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-700">Montant</th>
                                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-700">Notes</th>
                                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-700">Actions</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {confie.versements.map((versement, index) => (
                                    <tr key={index} className="border-b border-gray-200">
                                      <td className="px-3 py-2">
                                        {new Date(versement.dateVersement).toLocaleDateString('fr-FR')}
                                      </td>
                                      <td className="px-3 py-2 font-semibold text-green-600">
                                        {formatCurrency(versement.montant)}
                                      </td>
                                      <td className="px-3 py-2 text-gray-600">
                                        {versement.notes || '-'}
                                      </td>
                                      <td className="px-3 py-2">
                                        <button
                                          onClick={() => handleDownloadReceipt(confie._id, index)}
                                          className="text-blue-600 hover:text-blue-800 text-xs sm:text-sm font-medium"
                                        >
                                          📄 Télécharger reçu
                                        </button>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
            </tbody>
          </table>
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-4 lg:p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4">Nouveau confié</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Montant confié *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.montantConfie}
                  onChange={(e) => setFormData({ ...formData, montantConfie: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Date</label>
                <input
                  type="date"
                  value={formData.dateConfie}
                  onChange={(e) => setFormData({ ...formData, dateConfie: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Bénéficiaire *</label>
                <input
                  type="text"
                  required
                  value={formData.beneficiaire}
                  onChange={(e) => setFormData({ ...formData, beneficiaire: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Motif</label>
                <textarea
                  value={formData.motif}
                  onChange={(e) => setFormData({ ...formData, motif: e.target.value })}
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

      {showEditModal && selectedConfie && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-4 lg:p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4">Modifier un confié</h2>
            <form onSubmit={handleUpdateConfie} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Montant confié *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.montantConfie}
                  onChange={(e) => setFormData({ ...formData, montantConfie: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Date</label>
                <input
                  type="date"
                  value={formData.dateConfie}
                  onChange={(e) => setFormData({ ...formData, dateConfie: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Bénéficiaire *</label>
                <input
                  type="text"
                  required
                  value={formData.beneficiaire}
                  onChange={(e) => setFormData({ ...formData, beneficiaire: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Motif</label>
                <textarea
                  value={formData.motif}
                  onChange={(e) => setFormData({ ...formData, motif: e.target.value })}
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
                  className="px-6 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700"
                >
                  Modifier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showVersementModal && selectedConfie && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-4 lg:p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4">Enregistrer un versement</h2>
            <div className="mb-4 p-4 bg-gray-50 rounded">
              <p>Montant confié: {formatCurrency(selectedConfie.montantConfie)}</p>
              <p>Solde restant: {formatCurrency(selectedConfie.soldeRestant)}</p>
            </div>
            <form onSubmit={handleVersement} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Montant *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  max={selectedConfie.soldeRestant}
                  value={versementData.montant}
                  onChange={(e) => setVersementData({ ...versementData, montant: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Notes</label>
                <textarea
                  value={versementData.notes}
                  onChange={(e) => setVersementData({ ...versementData, notes: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                  rows="3"
                />
              </div>
              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => setShowVersementModal(false)}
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
          </div>
        </div>
      )}
    </div>
  );
};

export default Confie;

