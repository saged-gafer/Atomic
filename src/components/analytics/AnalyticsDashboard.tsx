"use client";
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useAppContext } from '@/context/AppContext';
import { translations } from '@/lib/i18n';

export default function AnalyticsDashboard() {
  const { userData } = useAppContext();
  if (!userData) return null;
  const t = translations[userData.language || 'en'];

  // Aggregate real logs
  const logs = userData.logs || [];
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const chartData = days.map(dayName => {
    const dayLogs = logs.filter(log => {
      const logDay = new Date(log.date).getDay();
      return days[logDay] === dayName && log.type === 'study';
    });
    const totalSeconds = dayLogs.reduce((sum, log) => sum + log.duration, 0);
    return { name: dayName, hours: parseFloat((totalSeconds / 3600).toFixed(2)) };
  });

  return (
    <div className="bg-card p-6 rounded-2xl shadow-lg border border-muted mt-8">
      <h2 className="text-xl font-bold mb-4 text-card-foreground">{t.weekly_progress}</h2>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
            <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
            <Tooltip cursor={{fill: '#334155'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.3)', backgroundColor: '#1e293b', color: '#f1f5f9' }} />
            <Bar dataKey="hours" radius={[4, 4, 0, 0]}>{chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.hours >= userData.dailyStudyHours ? '#3b82f6' : '#60a5fa'} />)}</Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-4 text-sm text-muted-foreground text-center">{t.goal}: {userData.dailyStudyHours} {t.hours_per_day}</p>
    </div>
  );
}
