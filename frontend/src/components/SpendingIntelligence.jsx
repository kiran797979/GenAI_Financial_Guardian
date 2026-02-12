import React from 'react';
import { motion } from 'framer-motion';
import { 
  Brain,
  PieChart,
  Calendar,
  TrendingUp,
  CreditCard,
  Users,
  Activity,
  Sparkles
} from 'lucide-react';
import { formatCurrency } from '../services/api';

const SpendingIntelligence = ({ intelligence }) => {
  if (!intelligence) return null;

  const {
    patterns,
    dominant_category,
    most_active_day,
    avg_transaction_size,
    micro_transaction_count,
    micro_transaction_total,
    merchant_diversity,
    spending_consistency,
  } = intelligence;

  const getConsistencyColor = (consistency) => {
    switch (consistency) {
      case 'consistent':
        return 'text-emerald-400';
      case 'variable':
        return 'text-yellow-400';
      case 'erratic':
        return 'text-red-400';
      default:
        return 'text-white/60';
    }
  };

  const getPatternSeverityColor = (severity) => {
    switch (severity) {
      case 'warning':
        return 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400';
      case 'alert':
        return 'bg-red-500/10 border-red-500/30 text-red-400';
      case 'positive':
        return 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400';
      default:
        return 'bg-blue-500/10 border-blue-500/30 text-blue-400';
    }
  };

  const categoryEmojis = {
    Food: '🍔',
    Travel: '✈️',
    Bills: '📄',
    Shopping: '🛒',
    Subscriptions: '📱',
    EMI: '💳',
    Transfer: '↔️',
    Income: '💰',
    Other: '📦',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl border border-white/10 p-6"
    >
      {/* Background gradient */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute bottom-0 right-0 w-64 h-64 rounded-full opacity-10 blur-3xl bg-gradient-to-tl from-purple-500 to-pink-500" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
            <Brain className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold text-white">Spending Intelligence</h3>
            <p className="text-white/50 text-sm">AI-detected patterns & insights</p>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          {/* Dominant Category */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="p-4 rounded-xl bg-white/5 border border-white/10 text-center"
          >
            <div className="w-10 h-10 rounded-full bg-pink-500/20 flex items-center justify-center mx-auto mb-2">
              <span className="text-xl">{categoryEmojis[dominant_category] || '📦'}</span>
            </div>
            <p className="text-white/50 text-xs mb-1">Top Category</p>
            <p className="text-white font-medium text-sm truncate">{dominant_category}</p>
          </motion.div>

          {/* Most Active Day */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="p-4 rounded-xl bg-white/5 border border-white/10 text-center"
          >
            <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center mx-auto mb-2">
              <Calendar className="w-5 h-5 text-blue-400" />
            </div>
            <p className="text-white/50 text-xs mb-1">Most Active</p>
            <p className="text-white font-medium text-sm">{most_active_day}</p>
          </motion.div>

          {/* Avg Transaction */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="p-4 rounded-xl bg-white/5 border border-white/10 text-center"
          >
            <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-2">
              <CreditCard className="w-5 h-5 text-emerald-400" />
            </div>
            <p className="text-white/50 text-xs mb-1">Avg Transaction</p>
            <p className="text-emerald-400 font-mono font-medium text-sm">{formatCurrency(avg_transaction_size)}</p>
          </motion.div>

          {/* Merchant Diversity */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="p-4 rounded-xl bg-white/5 border border-white/10 text-center"
          >
            <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center mx-auto mb-2">
              <Users className="w-5 h-5 text-orange-400" />
            </div>
            <p className="text-white/50 text-xs mb-1">Merchants</p>
            <p className="text-white font-medium text-sm">{merchant_diversity} unique</p>
          </motion.div>
        </div>

        {/* Micro Transactions & Consistency */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
            className="p-4 rounded-xl bg-white/5 border border-white/10"
          >
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-yellow-400" />
              <span className="text-white/60 text-sm">Micro Transactions</span>
            </div>
            <div className="flex justify-between items-end">
              <div>
                <p className="font-mono text-2xl font-bold text-white">{micro_transaction_count}</p>
                <p className="text-white/40 text-xs">under ₹100</p>
              </div>
              <div className="text-right">
                <p className="font-mono text-lg font-semibold text-yellow-400">
                  {formatCurrency(micro_transaction_total)}
                </p>
                <p className="text-white/40 text-xs">total spent</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.7 }}
            className="p-4 rounded-xl bg-white/5 border border-white/10"
          >
            <div className="flex items-center gap-2 mb-3">
              <Activity className="w-4 h-4 text-purple-400" />
              <span className="text-white/60 text-sm">Spending Pattern</span>
            </div>
            <p className={`font-display text-2xl font-bold capitalize ${getConsistencyColor(spending_consistency)}`}>
              {spending_consistency}
            </p>
            <p className="text-white/40 text-xs mt-1">
              {spending_consistency === 'consistent' 
                ? 'Great! Predictable spending' 
                : spending_consistency === 'variable' 
                  ? 'Moderate variation detected'
                  : 'High variation - consider budgeting'}
            </p>
          </motion.div>
        </div>

        {/* Detected Patterns */}
        {patterns && patterns.length > 0 && (
          <div>
            <h4 className="text-white/60 text-sm font-medium mb-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Detected Patterns
            </h4>
            <div className="space-y-2">
              {patterns.slice(0, 5).map((pattern, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8 + index * 0.1 }}
                  className={`p-3 rounded-xl border ${getPatternSeverityColor(pattern.severity)}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-white font-medium text-sm">{pattern.pattern_type.replace(/_/g, ' ')}</p>
                      <p className="text-white/60 text-xs mt-1">{pattern.description}</p>
                    </div>
                    {pattern.total_amount && (
                      <span className="font-mono text-xs ml-2 flex-shrink-0">
                        {formatCurrency(pattern.total_amount)}
                      </span>
                    )}
                  </div>
                  {pattern.percentage && (
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(pattern.percentage, 100)}%` }}
                          transition={{ duration: 0.8, delay: 1 + index * 0.1 }}
                          className="h-full rounded-full bg-current opacity-60"
                        />
                      </div>
                      <span className="text-xs font-mono">{pattern.percentage.toFixed(1)}%</span>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default SpendingIntelligence;
