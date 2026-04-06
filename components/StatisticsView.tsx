import React, { useState, useEffect } from 'react';
import { ArrowLeft, Lock, Calendar, User, MessageSquare, CheckCircle, XCircle, BarChart3 } from 'lucide-react';
import { formatCurrency } from '../utils/format';

interface Stat {
  date: string;
  userType: string;
  resolved: string;
  observations: string;
}

interface Props {
  onBack: () => void;
}

const StatisticsView: React.FC<Props> = ({ onBack }) => {
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [stats, setStats] = useState<Stat[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const response = await fetch(`/api/stats?password=${encodeURIComponent(password)}`);
      if (response.ok) {
        const data = await response.json();
        setStats(data);
        setIsAuthenticated(true);
      } else {
        setError('Contraseña incorrecta');
      }
    } catch (err) {
      setError('Error al conectar con el servidor');
    } finally {
      setIsLoading(false);
    }
  };

  const resolvedCount = stats.filter(s => s.resolved === 'Sí').length;
  const unresolvedCount = stats.filter(s => s.resolved === 'No').length;

  if (!isAuthenticated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-2xl border border-gray-100 w-full max-w-md animate-fade-in">
          <div className="flex justify-center mb-6">
            <div className="bg-violet-100 p-4 rounded-full">
              <Lock className="w-8 h-8 text-violet-600" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">Acceso Restringido</h2>
          <p className="text-center text-gray-500 mb-8">Ingresa la contraseña de administrador para ver las estadísticas.</p>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Contraseña"
                className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
                autoFocus
              />
              {error && <p className="text-rose-500 text-sm mt-2 font-medium">{error}</p>}
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-violet-600 text-white rounded-xl font-bold shadow-lg hover:bg-violet-700 transition-all transform hover:-translate-y-0.5 disabled:opacity-50"
            >
              {isLoading ? 'Verificando...' : 'Entrar'}
            </button>
            <button
              type="button"
              onClick={onBack}
              className="w-full py-2 text-gray-500 hover:text-gray-700 transition-colors"
            >
              Volver
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-8">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="flex items-center gap-2 text-gray-600 hover:text-violet-600 transition-colors font-bold">
          <ArrowLeft size={20} /> Volver al simulador
        </button>
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <BarChart3 className="text-violet-600" /> Estadísticas de Consultas
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-2xl flex items-center gap-6 shadow-sm">
          <div className="bg-emerald-500 p-4 rounded-xl text-white">
            <CheckCircle size={32} />
          </div>
          <div>
            <p className="text-emerald-700 font-bold uppercase tracking-wider text-xs">Consultas Resueltas</p>
            <p className="text-4xl font-black text-emerald-900">{resolvedCount}</p>
          </div>
        </div>
        <div className="bg-rose-50 border border-rose-100 p-6 rounded-2xl flex items-center gap-6 shadow-sm">
          <div className="bg-rose-500 p-4 rounded-xl text-white">
            <XCircle size={32} />
          </div>
          <div>
            <p className="text-rose-700 font-bold uppercase tracking-wider text-xs">Consultas No Resueltas</p>
            <p className="text-4xl font-black text-rose-900">{unresolvedCount}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="p-4 font-bold text-gray-600 text-sm uppercase tracking-wider">Número</th>
                <th className="p-4 font-bold text-gray-600 text-sm uppercase tracking-wider">Fecha</th>
                <th className="p-4 font-bold text-gray-600 text-sm uppercase tracking-wider">Tipo de Usuario</th>
                <th className="p-4 font-bold text-gray-600 text-sm uppercase tracking-wider">Resolvió</th>
                <th className="p-4 font-bold text-gray-600 text-sm uppercase tracking-wider">Observaciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {stats.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-gray-400 italic">No hay datos registrados aún.</td>
                </tr>
              ) : (
                stats.map((stat, index) => (
                  <tr key={index} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 font-bold text-gray-400">#{stats.length - index}</td>
                    <td className="p-4 text-gray-600 flex items-center gap-2"><Calendar size={14} className="text-gray-400" /> {stat.date}</td>
                    <td className="p-4 text-gray-700 font-medium"><div className="flex items-center gap-2"><User size={14} className="text-gray-400" /> {stat.userType}</div></td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${stat.resolved === 'Sí' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                        {stat.resolved === 'Sí' ? <CheckCircle size={12} /> : <XCircle size={12} />}
                        {stat.resolved}
                      </span>
                    </td>
                    <td className="p-4 text-gray-600 max-w-xs truncate" title={stat.observations}>
                      <div className="flex items-start gap-2">
                        <MessageSquare size={14} className="text-gray-400 mt-1 flex-shrink-0" />
                        <span className="text-sm italic">{stat.observations || '-'}</span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StatisticsView;
