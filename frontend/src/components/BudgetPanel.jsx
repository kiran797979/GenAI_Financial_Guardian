import React from 'react';
import { motion } from 'framer-motion';
import { 
  PiggyBank, 
  Wallet, 
  Target, 
  Lightbulb,
  Calendar,
  CalendarDays,
  CalendarRange,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { formatCurrency } from '../services/api';

const BudgetPanel = ({ budgetPlan }) => {
  if (!budgetPlan) return null;

  const {
    daily_budget,
    weekly_budget,
    monthly_budget,
    savings_target,
    emergency_fund_target,
    category_limits,
    tips,
  } = budgetPlan;

  const categoryIcons = {
    Food: '🍔',
    Travel: '✈️',
    Bills: '📄',
    Shopping: '🛒',
    Subscriptions: '📱',
    EMI: '💳',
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
        <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full opacity-10 blur-3xl bg-gradient-to-tr from-emerald-500 to-cyan-500" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
            <PiggyBank className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold text-white">Smart Budget Plan</h3>
            <p className="text-white/50 text-sm">Personalized spending limits</p>
          </div>
        </div>

        {/* Budget Cards */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="p-4 rounded-xl bg-gradient-to-br from-indigo-500/20 to-transparent border border-indigo-500/30 text-center"
          >
            <Calendar className="w-5 h-5 text-indigo-400 mx-auto mb-2" />
            <p className="text-white/50 text-xs mb-1">Daily</p>
            <p className="font-mono text-lg font-bold text-indigo-400">
              {formatCurrency(daily_budget)}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="p-4 rounded-xl bg-gradient-to-br from-purple-500/20 to-transparent border border-purple-500/30 text-center"
          >
            <CalendarDays className="w-5 h-5 text-purple-400 mx-auto mb-2" />
            <p className="text-white/50 text-xs mb-1">Weekly</p>
            <p className="font-mono text-lg font-bold text-purple-400">
              {formatCurrency(weekly_budget)}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="p-4 rounded-xl bg-gradient-to-br from-pink-500/20 to-transparent border border-pink-500/30 text-center"
          >
            <CalendarRange className="w-5 h-5 text-pink-400 mx-auto mb-2" />
            <p className="text-white/50 text-xs mb-1">Monthly</p>
            <p className="font-mono text-lg font-bold text-pink-400">
              {formatCurrency(monthly_budget)}
            </p>
          </motion.div>
        </div>

        {/* Savings Targets */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="p-4 rounded-xl bg-white/5 border border-white/10"
          >
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-emerald-400" />
              <span className="text-white/60 text-xs">Savings Target</span>
            </div>
            <p className="font-mono text-xl font-bold text-emerald-400">
              {formatCurrency(savings_target)}
            </p>
            <p className="text-white/40 text-xs mt-1">Monthly goal</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
            className="p-4 rounded-xl bg-white/5 border border-white/10"
          >
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="w-4 h-4 text-blue-400" />
              <span className="text-white/60 text-xs">Emergency Fund</span>
            </div>
            <p className="font-mono text-xl font-bold text-blue-400">
              {formatCurrency(emergency_fund_target)}
            </p>
            <p className="text-white/40 text-xs mt-1">6-month buffer</p>
          </motion.div>
        </div>

        {/* Category Limits */}
        {category_limits && Object.keys(category_limits).length > 0 && (
          <div className="mb-6">
            <h4 className="text-white/60 text-sm font-medium mb-3">Category Limits</h4>
            <div className="space-y-2">
              {Object.entries(category_limits).slice(0, 5).map(([category, limit], index) => (
                <motion.div
                  key={category}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                  className="flex items-center justify-between py-2 px-3 rounded-lg bg-white/5"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{categoryIcons[category] || '📦'}</span>
                    <span className="text-white/70 text-sm">{category}</span>
                  </div>
                  <span className="font-mono text-sm font-medium text-white/80">
                    {formatCurrency(limit)}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Tips */}
        {tips && tips.length > 0 && (
          <div className="pt-6 border-t border-white/10">
            <div className="flex items-center gap-2 mb-4">
              <Lightbulb className="w-4 h-4 text-yellow-400" />
              <h4 className="text-white/60 text-sm font-medium">Smart Tips</h4>
            </div>
            <div className="space-y-2">
              {tips.slice(0, 4).map((tip, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1 + index * 0.1 }}
                  className="flex items-start gap-2 text-sm"
                >
                  <ChevronRight className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span className="text-white/60">{tip}</span>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default BudgetPanel;
