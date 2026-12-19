import React, { useEffect, useState } from 'react';
import {
  Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { Activity, Shield, Tractor, Users } from 'lucide-react';
import { api } from '../lib/api';
import { useApp } from '../context/AppContext';
import { PageHeader, StatCard } from '../components/UiPrimitives';

const ROLE_COLORS = ['#16A36A', '#123D2B', '#B7E36A'];

export function AdminPage() {
  const { toast } = useApp();
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);

  const load = async () => {
    try {
      const [o, u] = await Promise.all([api.getAdminOverview(), api.getAdminUsers()]);
      setOverview(o);
      setUsers(Array.isArray(u) ? u : []);
    } catch (err) {
      toast(err.message || 'Admin access required.', 'error');
    }
  };

  useEffect(() => { load(); }, []);

  const toggleActive = async (u) => {
    try {
      await api.updateAdminUserStatus(u.id, !u.isActive);
      toast(`User ${!u.isActive ? 'activated' : 'suspended'}`, 'success');
      load();
    } catch (err) { toast(err.message, 'error'); }
  };

  const changeRole = async (u, role) => {
    try {
      await api.updateAdminUserRole(u.id, role);
      toast('Role updated', 'success');
      load();
    } catch (err) { toast(err.message, 'error'); }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Control Panel"
        subtitle="Platform-wide statistics, AI service health monitoring, and role-based user management."
        badge="RBAC Protected"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Farmers" value={overview?.totalFarmers ?? 0} sub={`${overview?.totalUsers ?? 0} total accounts`} />
        <StatCard icon={Tractor} label="Registered Farms" value={overview?.totalFarms ?? 0} sub={`${overview?.activeUsers ?? 0} active users`} tone="forest" />
        <StatCard icon={Activity} label="AI Predictions" value={overview?.totalPredictions ?? 0} sub={`${overview?.diseaseAlerts ?? 0} medium/high alerts`} tone="amber" />
        <StatCard
          icon={Shield}
          label="AI Service Status"
          value={overview?.aiServiceStatus?.status === 'UP' || overview?.aiServiceStatus?.status === 'ok' ? 'Online' : 'Standby'}
          sub={overview?.aiServiceStatus?.diseaseModelMode || 'FastAPI ML engine'}
          tone="emerald"
        />
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 agri-card p-6">
          <h2 className="font-display font-bold text-lg text-forest dark:text-white mb-4">Disease Detection Distribution</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overview?.diseaseDistribution || []}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#16A36A" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 agri-card p-6">
          <h2 className="font-display font-bold text-lg text-forest dark:text-white mb-4">User Role Breakdown</h2>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: 'Farmers', value: users.filter((u) => u.role === 'FARMER').length },
                    { name: 'Experts', value: users.filter((u) => u.role === 'EXPERT').length },
                    { name: 'Admins', value: users.filter((u) => u.role === 'ADMIN').length },
                  ]}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={4}
                >
                  {[0, 1, 2].map((i) => <Cell key={i} fill={ROLE_COLORS[i]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 text-xs font-semibold text-slate-600 dark:text-slate-300 mt-1">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emeraldBrand" /> Farmers</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-forest" /> Experts</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-limeBrand" /> Admins</span>
          </div>
        </div>
      </div>

      <div className="agri-card p-6 overflow-x-auto">
        <h2 className="font-display font-bold text-lg text-forest dark:text-white mb-4">User Management</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-100 dark:border-white/10">
              <th className="pb-3 pr-4">Name</th>
              <th className="pb-3 pr-4">Email</th>
              <th className="pb-3 pr-4">Role</th>
              <th className="pb-3 pr-4">Status</th>
              <th className="pb-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/5">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="py-3 pr-4 font-bold">{u.fullName}</td>
                <td className="py-3 pr-4 text-xs text-slate-500">{u.email}</td>
                <td className="py-3 pr-4">
                  <select className="agri-input py-1 text-xs w-32" value={u.role} onChange={(e) => changeRole(u, e.target.value)}>
                    <option value="FARMER">FARMER</option>
                    <option value="EXPERT">EXPERT</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </td>
                <td className="py-3 pr-4">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${u.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                    {u.isActive ? 'Active' : 'Suspended'}
                  </span>
                </td>
                <td className="py-3">
                  <button onClick={() => toggleActive(u)} className="text-xs font-semibold text-emeraldBrand hover:underline">
                    {u.isActive ? 'Suspend' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
