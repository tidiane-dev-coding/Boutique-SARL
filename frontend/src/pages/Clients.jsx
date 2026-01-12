import { useEffect, useState } from 'react';
import { clientService } from '../services/clientService';
import toast from 'react-hot-toast';
import { formatCurrency } from '../utils/currency';

const Clients = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [clientHistory, setClientHistory] = useState(null);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    adresse: '',
    ville: '',
    codePostal: ''
  });
  const [search, setSearch] = useState('');
  const [showDebtorsOnly, setShowDebtorsOnly] = useState(false);

  useEffect(() => {
    loadClients();
  }, [search, showDebtorsOnly]);

  const loadClients = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (showDebtorsOnly) params.hasDebt = 'true';
      const response = await clientService.getAll(params);
      if (response.data.success) {
        setClients(response.data.data);
      }
    } catch (error) {
      toast.error('Erreur lors du chargement des clients');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingClient) {
        await clientService.update(editingClient._id, formData);
        toast.success('Client mis à jour');
      } else {
        await clientService.create(formData);
        toast.success('Client créé');
      }
      setShowModal(false);
      resetForm();
      loadClients();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de la sauvegarde');
    }
  };

  const handleEdit = (client) => {
    setEditingClient(client);
    setFormData({
      nom: client.nom,
      prenom: client.prenom || '',
      email: client.email || '',
      telephone: client.telephone || '',
      adresse: client.adresse || '',
      ville: client.ville || '',
      codePostal: client.codePostal || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce client ?')) {
      try {
        await clientService.delete(id);
        toast.success('Client supprimé');
        loadClients();
      } catch (error) {
        toast.error('Erreur lors de la suppression');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      nom: '',
      prenom: '',
      email: '',
      telephone: '',
      adresse: '',
      ville: '',
      codePostal: ''
    });
    setEditingClient(null);
  };

  const handleViewDetail = async (client) => {
    // Fermer le modal de création/modification s'il est ouvert
    if (showModal) {
      setShowModal(false);
      resetForm();
    }
    setSelectedClient(client);
    setShowDetailModal(true);
    setLoadingHistory(true);
    try {
      const response = await clientService.getHistory(client._id);
      if (response.data.success) {
        setClientHistory(response.data.data);
      }
    } catch (error) {
      toast.error('Erreur lors du chargement de l\'historique');
    } finally {
      setLoadingHistory(false);
    }
  };

  return (
    <div className="space-y-4 lg:space-y-6 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">Clients</h1>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="bg-blue-600 text-white px-4 py-2 lg:px-6 lg:py-2 rounded-lg hover:bg-blue-700 text-sm lg:text-base w-full sm:w-auto"
        >
          + Nouveau client
        </button>
      </div>

      <div className="bg-white p-4 rounded-lg shadow space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Rechercher par nom, prénom ou email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 px-4 py-2 border rounded-lg text-sm"
          />
          <label className="flex items-center gap-2 px-4 py-2 border rounded-lg cursor-pointer hover:bg-gray-50">
            <input
              type="checkbox"
              checked={showDebtorsOnly}
              onChange={(e) => setShowDebtorsOnly(e.target.checked)}
              className="w-4 h-4"
            />
            <span className="text-sm font-medium text-gray-700">
              Afficher uniquement les débiteurs
            </span>
          </label>
        </div>
        {showDebtorsOnly && (
          <div className="text-sm text-yellow-700 bg-yellow-50 px-3 py-2 rounded border border-yellow-200">
              ⚠️ Affichage des clients avec un solde &gt; 0 (qui doivent de l'argent)
          </div>
        )}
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
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Téléphone</th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  <div className="flex items-center gap-2">
                    Solde
                    <span className="text-xs text-gray-400 font-normal" title="Montant que le client doit encore payer">
                      (dette)
                    </span>
                  </div>
                </th>
                <th className="px-2 sm:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {clients.map((client) => (
                <tr key={client._id} className={client.solde > 0 ? 'bg-yellow-50' : ''}>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4 font-medium break-words min-w-[120px]">
                    {client.prenom} {client.nom}
                  </td>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4 break-words text-sm">{client.email || '-'}</td>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4 break-words text-sm">{client.telephone || '-'}</td>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4 break-words text-sm">
                    <div className="flex items-center gap-2">
                      {client.solde > 0 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-yellow-100 text-yellow-800 font-bold text-xs sm:text-sm">
                          <span>⚠️</span>
                          {formatCurrency(client.solde)}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-100 text-green-700 font-medium text-xs sm:text-sm">
                          <span>✓</span>
                          {formatCurrency(client.solde)}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-2 sm:px-4 lg:px-6 py-3 sm:py-4">
                    <div className="flex flex-col sm:flex-row gap-1 sm:gap-2">
                      <button
                        onClick={() => handleViewDetail(client)}
                        className="text-green-600 hover:underline text-xs sm:text-sm font-medium"
                        title="Voir le détail du solde"
                      >
                        Détail
                      </button>
                      <button
                        onClick={() => handleEdit(client)}
                        className="text-blue-600 hover:underline text-xs sm:text-sm"
                      >
                        Modifier
                      </button>
                      <button
                        onClick={() => handleDelete(client._id)}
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

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[50] p-4" onClick={(e) => {
          if (e.target === e.currentTarget) {
            setShowModal(false);
            resetForm();
          }
        }}>
          <div className="bg-white rounded-lg p-4 lg:p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl relative">
            <h2 className="text-2xl font-bold mb-4">
              {editingClient ? 'Modifier le client' : 'Nouveau client'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  <label className="block text-sm font-medium mb-1">Prénom</label>
                  <input
                    type="text"
                    value={formData.prenom}
                    onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Téléphone</label>
                  <input
                    type="tel"
                    value={formData.telephone}
                    onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Adresse</label>
                  <input
                    type="text"
                    value={formData.adresse}
                    onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Ville</label>
                  <input
                    type="text"
                    value={formData.ville}
                    onChange={(e) => setFormData({ ...formData, ville: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Code postal</label>
                  <input
                    type="text"
                    value={formData.codePostal}
                    onChange={(e) => setFormData({ ...formData, codePostal: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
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
                  {editingClient ? 'Modifier' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Détail du Solde */}
      {showDetailModal && selectedClient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4 lg:pl-80" style={{ zIndex: 9999 }} onClick={(e) => {
          if (e.target === e.currentTarget) {
            setShowDetailModal(false);
            setSelectedClient(null);
            setClientHistory(null);
          }
        }}>
          <div className="bg-white rounded-lg p-6 lg:p-8 w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl relative border-2 border-gray-300">
            <button
              onClick={() => {
                setShowDetailModal(false);
                setSelectedClient(null);
                setClientHistory(null);
              }}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-3xl font-bold w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors z-10"
              title="Fermer"
            >
              ×
            </button>
            <div className="mb-6">
              <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-4 pr-12">
                Détail du solde - {selectedClient.prenom} {selectedClient.nom}
              </h2>
              <div className="mt-3 mb-3 space-y-2">
                <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg ${
                  selectedClient.solde > 0 
                    ? 'bg-yellow-100 text-yellow-800' 
                    : 'bg-green-100 text-green-700'
                }`}>
                  <span className="font-bold text-lg">
                    Solde stocké: {formatCurrency(selectedClient.solde)}
                  </span>
                </div>
                {clientHistory && clientHistory.soldeReel !== undefined && (
                  <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg ml-2 ${
                    clientHistory.soldeReel > 0 
                      ? 'bg-red-100 text-red-800' 
                      : 'bg-green-100 text-green-700'
                  }`}>
                    <span className="font-bold text-lg">
                      Solde réel (calculé): {formatCurrency(clientHistory.soldeReel)}
                    </span>
                  </div>
                )}
                {clientHistory && clientHistory.soldeReel !== undefined && 
                 Math.abs(clientHistory.soldeReel - (selectedClient.solde || 0)) > 0.01 && (
                  <div className="mt-2">
                    <button
                      onClick={async () => {
                        if (window.confirm('Voulez-vous recalculer le solde à partir des factures ?')) {
                          try {
                            await clientService.recalculateBalance(selectedClient._id);
                            toast.success('Solde recalculé avec succès');
                            loadClients();
                            handleViewDetail(selectedClient);
                          } catch (error) {
                            toast.error('Erreur lors du recalcul');
                          }
                        }
                      }}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                    >
                      🔄 Recalculer le solde
                    </button>
                  </div>
                )}
              </div>
              <p className="text-sm text-gray-600 mt-3">
                Le solde représente le montant total que le client doit encore payer (somme des factures non payées ou partiellement payées).
                {clientHistory && clientHistory.soldeReel !== undefined && 
                 Math.abs(clientHistory.soldeReel - (selectedClient.solde || 0)) > 0.01 && (
                  <span className="block mt-2 text-red-600 font-semibold">
                    ⚠️ Attention: Le solde stocké ne correspond pas au solde réel calculé à partir des factures !
                  </span>
                )}
              </p>
            </div>

            {loadingHistory ? (
              <div className="text-center py-8">Chargement de l'historique...</div>
            ) : clientHistory ? (
              <div className="space-y-6">
                {/* Factures */}
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                    📄 Factures ({clientHistory.factures.length})
                  </h3>
                  {clientHistory.factures.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">N° Facture</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Montant Total</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Montant Payé</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Reste</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {clientHistory.factures.map((facture) => {
                            const reste = facture.montantTotal - facture.montantPaye;
                            return (
                              <tr key={facture._id} className={reste > 0 ? 'bg-yellow-50' : ''}>
                                <td className="px-4 py-2 text-sm font-medium">{facture.numero}</td>
                                <td className="px-4 py-2 text-sm">
                                  {new Date(facture.dateFacture).toLocaleDateString('fr-FR')}
                                </td>
                                <td className="px-4 py-2 text-sm">{formatCurrency(facture.montantTotal)}</td>
                                <td className="px-4 py-2 text-sm text-green-600">{formatCurrency(facture.montantPaye)}</td>
                                <td className="px-4 py-2 text-sm font-bold text-red-600">
                                  {formatCurrency(reste)}
                                </td>
                                <td className="px-4 py-2 text-sm">
                                  <span className={`px-2 py-1 rounded text-xs ${
                                    facture.statut === 'paye' 
                                      ? 'bg-green-100 text-green-800'
                                      : facture.statut === 'partiel'
                                      ? 'bg-yellow-100 text-yellow-800'
                                      : 'bg-red-100 text-red-800'
                                  }`}>
                                    {facture.statut === 'paye' ? 'Payé' : 
                                     facture.statut === 'partiel' ? 'Partiel' : 'Non payé'}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-gray-600 text-center py-4">Aucune facture</p>
                  )}
                </div>

                {/* Paiements */}
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                    💰 Paiements ({clientHistory.paiements.length})
                  </h3>
                  {clientHistory.paiements.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Montant</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Mode</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Facture</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Notes</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {clientHistory.paiements.map((paiement) => (
                            <tr key={paiement._id} className="bg-green-50">
                              <td className="px-4 py-2 text-sm">
                                {new Date(paiement.datePaiement).toLocaleDateString('fr-FR')}
                              </td>
                              <td className="px-4 py-2 text-sm font-bold text-green-600">
                                {formatCurrency(paiement.montant)}
                              </td>
                              <td className="px-4 py-2 text-sm capitalize">{paiement.modePaiement}</td>
                              <td className="px-4 py-2 text-sm">{paiement.facture?.numero || '-'}</td>
                              <td className="px-4 py-2 text-sm text-gray-600">{paiement.notes || '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-gray-600 text-center py-4">Aucun paiement enregistré</p>
                  )}
                </div>

                {/* Résumé */}
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <h4 className="font-bold text-gray-900 mb-2">📊 Résumé</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Total factures: </span>
                      <span className="font-bold">
                        {formatCurrency(
                          clientHistory.factures.reduce((sum, f) => sum + f.montantTotal, 0)
                        )}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">Total payé: </span>
                      <span className="font-bold text-green-600">
                        {formatCurrency(
                          clientHistory.paiements.reduce((sum, p) => sum + p.montant, 0)
                        )}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">Solde restant: </span>
                      <span className={`font-bold ${
                        selectedClient.solde > 0 ? 'text-yellow-600' : 'text-green-600'
                      }`}>
                        {formatCurrency(selectedClient.solde)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-600">Aucune donnée disponible</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Clients;

