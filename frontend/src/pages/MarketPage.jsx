import React, { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Search, TrendingUp } from 'lucide-react';
import { api } from '../lib/api';
import { NoticeBanner, PageHeader } from '../components/UiPrimitives';

export function MarketPage() {
  const [query, setQuery] = useState('');
  const [data, setData] = useState({ items: [], dataSourceNotice: '' });

  const load = (crop = '') => {
    api.getMarketPrices(crop).then(setData).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const chartData = (data.items || []).slice(0, 8).map((item) => ({
    name: `${item.cropName} (${item.marketName.split(' ')[0]})`,
    modal: item.modalPrice || item.pricePerQuintal || 0,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Market Price Intelligence"
        subtitle="Compare indicative crop prices across mandis to plan harvest sales smarter."
        badge="Sample Reference Data"
      />

      <NoticeBanner>
        {data.dataSourceNotice || 'Sample indicative mandi reference prices are displayed for demonstration. Connect Agmarknet / e-NAM API for live daily auction feeds.'}
      </NoticeBanner>

      <div className="agri-card p-4 flex gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            className="agri-input pl-10"
            placeholder="Filter by crop (e.g. Rice, Tomato, Maize)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <button onClick={() => load(query)} className="agri-btn-primary">Filter</button>
      </div>

      <div className="agri-card p-6">
        <h2 className="font-display font-bold text-lg text-forest dark:text-white flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-emeraldBrand" /> Modal Price Comparison (₹ / Quintal)
        </h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="modal" fill="#16A36A" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="agri-card p-6 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-100 dark:border-white/10">
              <th className="pb-3 pr-4">Crop</th>
              <th className="pb-3 pr-4">Market</th>
              <th className="pb-3 pr-4">State</th>
              <th className="pb-3 pr-4">Min / Max (₹)</th>
              <th className="pb-3 pr-4">Modal Price (₹)</th>
              <th className="pb-3">Trend</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/5">
            {(data.items || []).map((item) => (
              <tr key={item.id}>
                <td className="py-3 pr-4 font-bold text-forest dark:text-white">{item.cropName}</td>
                <td className="py-3 pr-4">{item.marketName}</td>
                <td className="py-3 pr-4 text-xs text-slate-500">{item.state || 'Tamil Nadu'}</td>
                <td className="py-3 pr-4 text-xs">{item.minPrice ?? '-'} / {item.maxPrice ?? '-'}</td>
                <td className="py-3 pr-4 font-bold text-emeraldBrand">₹{item.modalPrice ?? item.pricePerQuintal}</td>
                <td className="py-3 text-xs font-semibold uppercase">{item.trend || 'STABLE'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
