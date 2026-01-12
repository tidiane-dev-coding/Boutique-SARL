import { useEffect, useState } from 'react';
import { dashboardService } from '../services/dashboardService';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';
import { formatCurrency } from '../utils/currency';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });
  
  // Check if user is admin
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    loadStats();
  }, [dateRange]);

  const loadStats = async () => {
    try {
      setLoading(true);
      const response = await dashboardService.getStats({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate
      });
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      toast.error('Erreur lors du chargement des statistiques');
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  if (loading) {
    return <div className="text-center py-12 text-gray-900 font-medium">Chargement...</div>;
  }

  if (!stats) {
    return <div className="text-center py-12 text-gray-900 font-medium">Aucune donnée disponible</div>;
  }

  return (
    <div className="space-y-4 lg:space-y-6 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Tableau de bord</h1>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 w-full sm:w-auto">
          <input
            type="date"
            value={dateRange.startDate}
            onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
            className="px-3 py-2 border-2 border-gray-300 rounded-lg text-sm w-full sm:w-auto bg-white text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          />
          <input
            type="date"
            value={dateRange.endDate}
            onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
            className="px-3 py-2 border-2 border-gray-300 rounded-lg text-sm w-full sm:w-auto bg-white text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          />
        </div>
      </div>

      {/* Stats Cards */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 ${isAdmin ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-4 lg:gap-6`}>
        <div className="bg-white p-4 lg:p-6 rounded-lg shadow-lg border-2 border-gray-200">
          <h3 className="text-gray-700 text-xs lg:text-sm font-semibold">Chiffre d'affaires</h3>
          <p className="text-2xl lg:text-3xl font-bold text-green-700 mt-2 break-words">
            {formatCurrency(stats.chiffreAffaires)}
          </p>
        </div>
        
        <div className="bg-white p-4 lg:p-6 rounded-lg shadow-lg border-2 border-gray-200">
          <h3 className="text-gray-700 text-xs lg:text-sm font-semibold">Dépenses</h3>
          <p className="text-2xl lg:text-3xl font-bold text-red-700 mt-2 break-words">
            {formatCurrency(stats.depensesTotal)}
          </p>
        </div>
        
        {/* Bénéfice - Only visible to admins */}
        {isAdmin && (
          <div className="bg-white p-4 lg:p-6 rounded-lg shadow-lg border-2 border-gray-200">
            <h3 className="text-gray-700 text-xs lg:text-sm font-semibold">Bénéfice</h3>
            <p className={`text-2xl lg:text-3xl font-bold mt-2 break-words ${stats.benefice >= 0 ? 'text-green-700' : 'text-red-700'}`}>
              {formatCurrency(stats.benefice)}
            </p>
          </div>
        )}
        
        <div className="bg-white p-4 lg:p-6 rounded-lg shadow-lg border-2 border-gray-200">
          <h3 className="text-gray-700 text-xs lg:text-sm font-semibold">Produits en rupture</h3>
          <p className="text-2xl lg:text-3xl font-bold text-orange-700 mt-2">
            {stats.produitsRupture}
          </p>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
        <div className="bg-white p-4 lg:p-6 rounded-lg shadow-lg border-2 border-gray-200 overflow-hidden">
          <h3 className="text-lg lg:text-xl font-bold text-gray-900 mb-4">Ventes par mois</h3>
          <ResponsiveContainer width="100%" height={250} className="lg:h-[300px]">
            <LineChart data={stats.ventesParMois}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="_id" tickFormatter={(value) => `${value.month}/${value.year}`} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="total" stroke="#8884d8" name="Total" />
              <Line type="monotone" dataKey="paye" stroke="#82ca9d" name="Payé" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-4 lg:p-6 rounded-lg shadow-lg border-2 border-gray-200 overflow-hidden">
          <h3 className="text-lg lg:text-xl font-bold text-gray-900 mb-4">Dépenses par catégorie</h3>
          <ResponsiveContainer width="100%" height={250} className="lg:h-[300px]">
            <PieChart>
              <Pie
                data={stats.depensesParCategorie}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="total"
              >
                {stats.depensesParCategorie.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Alerts and Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
        <div className="bg-white p-4 lg:p-6 rounded-lg shadow-lg border-2 border-gray-200">
          <h3 className="text-lg lg:text-xl font-bold text-gray-900 mb-4">Produits en rupture de stock</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {stats.produitsRuptureList.length > 0 ? (
              stats.produitsRuptureList.map((product) => (
                <div key={product._id} className="flex justify-between items-center p-3 bg-red-100 rounded border border-red-300">
                  <div>
                    <p className="font-semibold text-gray-900">{product.nom}</p>
                    <p className="text-sm text-gray-700">{product.categorie}</p>
                    {product.shop && product.shop.nom && (
                      <p className="text-xs text-gray-700">Boutique: {product.shop.nom}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-red-700 font-bold">Stock: {product.stockActuel}</p>
                    <p className="text-xs text-gray-700">Seuil: {product.seuilMinimum}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-700 text-center py-4 font-medium">Aucun produit en rupture</p>
            )}
          </div>
        </div>

        <div className="bg-white p-4 lg:p-6 rounded-lg shadow-lg border-2 border-gray-200">
          <h3 className="text-lg lg:text-xl font-bold text-gray-900 mb-4">Clients débiteurs</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {stats.clientsDebiteursList.length > 0 ? (
              stats.clientsDebiteursList.map((client) => (
                <div key={client._id} className="flex justify-between items-center p-3 bg-yellow-100 rounded border border-yellow-300">
                  <div>
                    <p className="font-semibold text-gray-900">{client.prenom} {client.nom}</p>
                  </div>
                  <p className="text-yellow-700 font-bold">{formatCurrency(client.solde)}</p>
                </div>
              ))
            ) : (
              <p className="text-gray-700 text-center py-4 font-medium">Aucun client débiteur</p>
            )}
          </div>
        </div>
      </div>

      {/* Top Products */}
      <div className="bg-white p-4 lg:p-6 rounded-lg shadow-lg border-2 border-gray-200 overflow-hidden">
        <h3 className="text-lg lg:text-xl font-bold text-gray-900 mb-4">Top produits vendus</h3>
        <ResponsiveContainer width="100%" height={250} className="lg:h-[300px]">
          <BarChart data={stats.topProduits}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="_id.nom" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="quantite" fill="#8884d8" name="Quantité" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Dashboard;

