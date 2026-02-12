import React from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Calendar, 
  AlertTriangle, 
  Target,
  Wallet,
  Clock
} from 'lucide-react';
import { formatCurrency } from '../services/api';

const ForecastPanel = ({ forecast }) => {
  if (!forecast) return null;

  const {
    projected_monthly_expense,
    projected_monthly_savings,
    balance_runway_days,
    risk_warning,
    expense_trend,
    savings_projection_30d,
    savings_projection_90d,
    depletion_date,
  } = forecast;

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'increasing':
        return { icon: TrendingUp, color: 'text-red-400', label: 'Increasing' };
      case 'decreasing':
        return { icon: TrendingDown, color: 'text-emerald-400', label: 'Decreasing' };
      default:
        return { icon: Minus, color: 'text-yellow-400', label: 'Stable' };
    }
  };

  const expenseTrend = getTrendIcon(expense_trend);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl border border-white/10 p-6"
    >
      {/* Background gradient */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10 blur-3xl bg-gradient-to-br from-blue-500 to-purple-500" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
            <Target className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold text-white">Financial Forecast</h3>
            <p className="text-white/50 text-sm">AI-powered projections</p>
          </div>
        </div>

        {/* Risk Warning */}
        {risk_warning && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-red-400 font-medium text-sm">Risk Warning</p>
                <p className="text-white/70 text-sm mt-1">{risk_warning}</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Main Stats Grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          {/* Runway Days */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-4 rounded-xl bg-white/5 border border-white/10"
          >
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-white/40" />
              <span className="text-white/60 text-xs">Balance Runway</span>
            </div>
            <p className={`font-mono text-2xl font-bold ${balance_runway_days > 60 ? 'text-emerald-400' : balance_runway_days > 30 ? 'text-yellow-400' : 'text-red-400'}`}>
              {balance_runway_days} days
            </p>
            {depletion_date && (
              <p className="text-white/40 text-xs mt-1">
                Until: {new Date(depletion_date).toLocaleDateString()}
              </p>
            )}
          </motion.div>

          {/* Expense Trend */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="p-4 rounded-xl bg-white/5 border border-white/10"
          >
            <div className="flex items-center gap-2 mb-2">
              <expenseTrend.icon className={`w-4 h-4 ${expenseTrend.color}`} />
              <span className="text-white/60 text-xs">Expense Trend</span>
            </div>
            <p className={`font-medium text-lg ${expenseTrend.color}`}>{expenseTrend.label}</p>
            <p className="text-white/40 text-xs mt-1">Based on recent patterns</p>
          </motion.div>
        </div>

        {/* Projections */}
        <div className="space-y-4">
          <h4 className="text-white/60 text-sm font-medium">Monthly Projections</h4>

          {/* Projected Monthly Expense */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="flex items-center justify-between py-3 px-4 rounded-xl bg-white/5"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center">
                <Wallet className="w-4 h-4 text-red-400" />
              </div>
              <span className="text-white/70 text-sm">Expected Expense</span>
            </div>
            <span className="font-mono text-red-400 font-semibold">
              {formatCurrency(projected_monthly_expense)}
            </span>
          </motion.div>

          {/* Projected Monthly Savings */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="flex items-center justify-between py-3 px-4 rounded-xl bg-white/5"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              </div>
              <span className="text-white/70 text-sm">Expected Savings</span>
            </div>
            <span className={`font-mono font-semibold ${projected_monthly_savings >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {formatCurrency(projected_monthly_savings)}
            </span>
          </motion.div>
        </div>

        {/* Savings Projection Timeline */}
        <div className="mt-6 pt-6 border-t border-white/10">
          <h4 className="text-white/60 text-sm font-medium mb-4">Savings Outlook</h4>
          <div className="grid grid-cols-2 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="text-center p-4 rounded-xl bg-gradient-to-br from-emerald-500/10 to-transparent border border-emerald-500/20"
            >
              <Calendar className="w-5 h-5 text-emerald-400 mx-auto mb-2" />
              <p className="text-white/50 text-xs mb-1">30 Days</p>
              <p className="font-mono text-lg font-bold text-emerald-400">
                {formatCurrency(savings_projection_30d)}
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="text-center p-4 rounded-xl bg-gradient-to-br from-blue-500/10 to-transparent border border-blue-500/20"
            >
              <Calendar className="w-5 h-5 text-blue-400 mx-auto mb-2" />
              <p className="text-white/50 text-xs mb-1">90 Days</p>
              <p className="font-mono text-lg font-bold text-blue-400">
                {formatCurrency(savings_projection_90d)}
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ForecastPanel;
