// src/pages/Analytics.jsx
import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, ResponsiveContainer,
  PieChart, Pie, Cell,
  BarChart, Bar, Legend
} from 'recharts';
import {
  RESPONSE_TIME_TREND,
  EMERGENCY_TYPES,
  VEHICLE_UTILIZATION,
  HOSPITAL_CAPACITY
} from '../data/mockAnalytics';

export default function Analytics() {
  return (
    <div className="p-6 h-full flex flex-col gap-5 overflow-y-auto bg-slate-950 font-sans text-slate-100">
      
      {/* Title Header */}
      <div className="flex items-center justify-between shrink-0">
        <h1 className="text-xl font-bold tracking-tight">Analytics Dashboard</h1>
      </div>

      {/* 2x2 Grid Layout matching the mockup */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pb-8">

        {/* 1. Response Time Trend */}
        <div className="bg-slate-900/50 border border-slate-800/90 rounded-2xl p-5 flex flex-col gap-3 shadow-lg">
          <h2 className="text-sm font-semibold text-slate-200">
            Response Time Trend (min)
          </h2>
          <div className="h-60 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={RESPONSE_TIME_TREND}>
                <XAxis 
                  dataKey="time" 
                  stroke="#64748b" 
                  tick={{ fontSize: 10 }}
                  axisLine={{ stroke: '#334155' }}
                  tickLine={false}
                />
                <YAxis 
                  stroke="#64748b" 
                  tick={{ fontSize: 10 }}
                  domain={[0, 60]}
                  ticks={[0, 15, 30, 45, 60]}
                  axisLine={{ stroke: '#334155' }}
                  tickLine={false}
                />
                <Line 
                  type="monotone" 
                  dataKey="avgTime" 
                  stroke="#3b82f6" 
                  strokeWidth={2} 
                  dot={false} 
                />
                <Line 
                  type="monotone" 
                  dataKey="targetTime" 
                  stroke="#10b981" 
                  strokeWidth={2} 
                  dot={false} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Emergency Types */}
        <div className="bg-slate-900/50 border border-slate-800/90 rounded-2xl p-5 flex flex-col gap-3 shadow-lg">
          <h2 className="text-sm font-semibold text-slate-200">Emergency Types</h2>
          <div className="h-60 w-full flex items-center justify-center">
            <div className="w-1/2 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={EMERGENCY_TYPES}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {EMERGENCY_TYPES.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Custom Pie Chart Legend */}
            <div className="w-1/2 flex flex-col gap-2 pl-4 text-xs font-medium">
              {EMERGENCY_TYPES.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span 
                      className="w-2.5 h-2.5 rounded-full shrink-0" 
                      style={{ backgroundColor: item.color }} 
                    />
                    <span className="text-slate-300">{item.name}</span>
                  </div>
                  <span className="font-mono text-slate-400 font-bold">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 3. Vehicle Utilization */}
        <div className="bg-slate-900/50 border border-slate-800/90 rounded-2xl p-5 flex flex-col gap-3 shadow-lg">
          <h2 className="text-sm font-semibold text-slate-200">Vehicle Utilization</h2>
          <div className="h-60 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={VEHICLE_UTILIZATION} barGap={3}>
                <XAxis 
                  dataKey="type" 
                  stroke="#64748b" 
                  tick={{ fontSize: 10 }}
                  axisLine={{ stroke: '#334155' }}
                  tickLine={false}
                />
                <YAxis 
                  stroke="#64748b" 
                  tick={{ fontSize: 10 }}
                  domain={[0, 4]}
                  ticks={[0, 1, 2, 3, 4]}
                  axisLine={{ stroke: '#334155' }}
                  tickLine={false}
                />
                <Bar dataKey="Dispatched" fill="#3b82f6" radius={[2, 2, 0, 0]} />
                <Bar dataKey="Available" fill="#10b981" radius={[2, 2, 0, 0]} />
                <Bar dataKey="Maintenance" fill="#64748b" radius={[2, 2, 0, 0]} />
                <Legend 
                  wrapperStyle={{ paddingTop: '10px', fontSize: '11px' }}
                  iconSize={10}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 4. Hospital Capacity (%) */}
        <div className="bg-slate-900/50 border border-slate-800/90 rounded-2xl p-5 flex flex-col gap-3 shadow-lg">
          <h2 className="text-sm font-semibold text-slate-200">Hospital Capacity (%)</h2>
          <div className="h-60 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={HOSPITAL_CAPACITY}>
                <XAxis 
                  dataKey="name" 
                  stroke="#64748b" 
                  tick={{ fontSize: 10 }}
                  axisLine={{ stroke: '#334155' }}
                  tickLine={false}
                />
                <YAxis 
                  stroke="#64748b" 
                  tick={{ fontSize: 10 }}
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                  axisLine={{ stroke: '#334155' }}
                  tickLine={false}
                />
                <Bar dataKey="capacity" radius={[2, 2, 0, 0]}>
                  {HOSPITAL_CAPACITY.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}