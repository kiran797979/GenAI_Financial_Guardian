import React from 'react';
import { motion } from 'framer-motion';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  Line,
  Area,
  AreaChart,
  Legend,
} from 'recharts';
import { PieChart as PieIcon, BarChart3, TrendingUp, AlertCircle } from 'lucide-react';
import { formatCurrency, formatCompactCurrency } from '../services/api';

// Premium color palette
const COLORS = [
  '#6366f1', // Indigo
  '#8b5cf6', // Purple
  '#ec4899', // Pink
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#3b82f6', // Blue
  '#14b8a6', // Teal
  '#f43f5e', // Rose
  '#84cc16', // Lime
  '#06b6d4', // Cyan
];

// Empty state component
const EmptyState = ({ message }) => (
  <div className="h-64 flex flex-col items-center justify-center text-white/30">
    <AlertCircle className="w-10 h-10 mb-3 opacity-50" />
    <p className="text-sm">{message}</p>
  </div>
);

// Custom tooltip component with safe rendering
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length && payload[0]) {
    const value = payload[0].value;
    const name = payload[0].name || label || 'Value';
    const percentage = payload[0].payload?.percentage;
    
    return (
      <div className="glass-card p-3 border border-white/20 shadow-lg">
        <p className="text-white/60 text-xs mb-1">{name}</p>
        <p className="font-mono text-white font-semibold">
          {formatCurrency(value || 0)}
        </p>
        {percentage !== undefined && (
          <p className="text-white/50 text-xs">
            {parseFloat(percentage || 0).toFixed(1)}% of total
          </p>
        )}
      </div>
    );
  }
  return null;
};

// Category Pie Chart
export const CategoryPieChart = ({ data }) => {
  // Safe data handling
  const safeData = Array.isArray(data) ? data : [];
  
  // Debug logging
  console.log('📊 CategoryPieChart data:', safeData);
  
  if (safeData.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card p-6 h-full"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center">
            <PieIcon className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold text-white">Spending by Category</h3>
            <p className="text-white/50 text-xs">Distribution of expenses</p>
          </div>
        </div>
        <EmptyState message="No category data available" />
      </motion.div>
    );
  }

  // Transform data for chart - ensure valid values
  const chartData = safeData
    .filter(item => item && item.total_amount > 0)
    .map((item, index) => ({
      name: item.category || 'Other',
      value: Math.max(0, parseFloat(item.total_amount) || 0),
      percentage: parseFloat(item.percentage) || 0,
      color: COLORS[index % COLORS.length],
    }));
  
  if (chartData.length === 0) {
    return (
      <motion.div className="glass-card p-6 h-full">
        <EmptyState message="No spending data to display" />
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6 }}
      className="glass-card p-6 h-full"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center">
          <PieIcon className="w-5 h-5 text-indigo-400" />
        </div>
        <div>
          <h3 className="font-display text-lg font-semibold text-white">Spending by Category</h3>
          <p className="text-white/50 text-xs">Distribution of expenses</p>
        </div>
      </div>

      {/* Chart */}
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={2}
              dataKey="value"
              animationBegin={0}
              animationDuration={1500}
            >
              {chartData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.color}
                  stroke="rgba(0,0,0,0.3)"
                  strokeWidth={2}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="grid grid-cols-2 gap-2 mt-4">
        {chartData.slice(0, 6).map((item, index) => (
          <motion.div
            key={item.name}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8 + index * 0.1 }}
            className="flex items-center gap-2 p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
          >
            <div
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ backgroundColor: item.color }}
            />
            <div className="min-w-0 flex-1">
              <p className="text-white/70 text-xs truncate">{item.name}</p>
              <p className="font-mono text-white text-xs font-medium">
                {formatCompactCurrency(item.value)}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

// Monthly Stats Line Chart
export const MonthlyStatsChart = ({ data }) => {
  // Safe data handling
  const safeData = Array.isArray(data) ? data : [];
  
  // Debug logging
  console.log('📊 MonthlyStatsChart data:', safeData);
  
  if (safeData.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card p-6 h-full"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold text-white">Monthly Overview</h3>
            <p className="text-white/50 text-xs">Income vs Expenses trend</p>
          </div>
        </div>
        <EmptyState message="No monthly data available" />
      </motion.div>
    );
  }

  // Transform data - ensure we have income/expense fields
  const chartData = safeData.map((item) => ({
    name: item.month || 'Unknown',
    income: Math.max(0, parseFloat(item.total_income || item.income) || 0),
    expense: Math.max(0, parseFloat(item.total_expense || item.expense) || 0),
    net: parseFloat(item.net_savings) || (parseFloat(item.total_income || item.income || 0) - parseFloat(item.total_expense || item.expense || 0)),
  }));

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, delay: 0.1 }}
      className="glass-card p-6 h-full"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
          <TrendingUp className="w-5 h-5 text-emerald-400" />
        </div>
        <div>
          <h3 className="font-display text-lg font-semibold text-white">Monthly Overview</h3>
          <p className="text-white/50 text-xs">Income vs Expenses trend</p>
        </div>
      </div>

      {/* Chart */}
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="name" 
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }}
              tickFormatter={(value) => formatCompactCurrency(value)}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="income"
              stroke="#10b981"
              strokeWidth={2}
              fill="url(#incomeGradient)"
              animationDuration={1500}
            />
            <Area
              type="monotone"
              dataKey="expense"
              stroke="#ef4444"
              strokeWidth={2}
              fill="url(#expenseGradient)"
              animationDuration={1500}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex justify-center gap-6 mt-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-emerald-500" />
          <span className="text-white/60 text-sm">Income</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <span className="text-white/60 text-sm">Expenses</span>
        </div>
      </div>
    </motion.div>
  );
};

// Top Merchants Bar Chart
export const TopMerchantsChart = ({ data }) => {
  // Safe data handling
  const safeData = Array.isArray(data) ? data : [];
  
  // Debug logging
  console.log('📊 TopMerchantsChart data:', safeData);
  
  if (safeData.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card p-6 h-full"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold text-white">Top Merchants</h3>
            <p className="text-white/50 text-xs">Where your money goes</p>
          </div>
        </div>
        <EmptyState message="No merchant data available" />
      </motion.div>
    );
  }

  // Transform data - handle both array and object formats
  const chartData = safeData
    .slice(0, 8)
    .filter(item => item && (item.total_amount > 0 || item.amount > 0))
    .map((item, index) => {
      const merchantName = item.merchant || item.name || 'Unknown';
      const amount = parseFloat(item.total_amount || item.amount) || 0;
      return {
        name: merchantName.length > 15 ? merchantName.substring(0, 15) + '...' : merchantName,
        fullName: merchantName,
        amount: Math.max(0, amount),
        count: parseInt(item.transaction_count || item.count) || 1,
        color: COLORS[index % COLORS.length],
      };
    });
  
  if (chartData.length === 0) {
    return (
      <motion.div className="glass-card p-6 h-full">
        <EmptyState message="No merchant spending to display" />
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="glass-card p-6 h-full"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
          <BarChart3 className="w-5 h-5 text-purple-400" />
        </div>
        <div>
          <h3 className="font-display text-lg font-semibold text-white">Top Merchants</h3>
          <p className="text-white/50 text-xs">Where your money goes</p>
        </div>
      </div>

      {/* Chart */}
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="vertical">
            <XAxis 
              type="number"
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }}
              tickFormatter={(value) => formatCompactCurrency(value)}
            />
            <YAxis 
              type="category"
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 11 }}
              width={100}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="glass-card p-3 border border-white/20 shadow-lg">
                      <p className="text-white/60 text-xs mb-1">{payload[0].payload.fullName}</p>
                      <p className="font-mono text-white font-semibold">
                        {formatCurrency(payload[0].value)}
                      </p>
                      <p className="text-white/50 text-xs">
                        {payload[0].payload.count} transactions
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar 
              dataKey="amount" 
              radius={[0, 8, 8, 0]}
              animationDuration={1500}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
};

// Charts Grid Component
const Charts = ({ summary }) => {
  // Safe data extraction
  const safeSummary = summary || {};
  const categories = Array.isArray(safeSummary.category_breakdown) ? safeSummary.category_breakdown : [];
  const months = Array.isArray(safeSummary.monthly_stats) ? safeSummary.monthly_stats : [];
  const merchants = Array.isArray(safeSummary.top_merchants) ? safeSummary.top_merchants : [];
  
  // Debug logging
  console.log('📊 Charts summary:', { categories, months, merchants });
  
  // Show message if no data at all
  if (!summary) {
    return (
      <div className="glass-card p-8 text-center">
        <AlertCircle className="w-12 h-12 text-white/30 mx-auto mb-4" />
        <p className="text-white/50">No financial data available for charts</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
      <CategoryPieChart data={categories} />
      <MonthlyStatsChart data={months} />
      <TopMerchantsChart data={merchants} />
    </div>
  );
};

export default Charts;
