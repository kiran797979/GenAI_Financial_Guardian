import React from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Receipt,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { formatCurrency, formatCompactCurrency } from '../services/api';

const SummaryCards = ({ summary }) => {
  if (!summary) return null;

  const cards = [
    {
      title: 'Total Income',
      value: summary.total_income,
      icon: TrendingUp,
      color: 'emerald',
      trend: '+',
      gradient: 'from-emerald-500/20 to-teal-500/20',
      iconBg: 'bg-emerald-500/20',
      iconColor: 'text-emerald-400',
      borderColor: 'border-emerald-500/30',
      glowColor: 'shadow-glow-success',
    },
    {
      title: 'Total Expenses',
      value: summary.total_expense,
      icon: TrendingDown,
      color: 'red',
      trend: '-',
      gradient: 'from-red-500/20 to-orange-500/20',
      iconBg: 'bg-red-500/20',
      iconColor: 'text-red-400',
      borderColor: 'border-red-500/30',
      glowColor: 'shadow-glow-danger',
    },
    {
      title: 'Net Balance',
      value: summary.net_balance,
      icon: Wallet,
      color: summary.net_balance >= 0 ? 'indigo' : 'red',
      trend: summary.net_balance >= 0 ? '+' : '-',
      gradient: summary.net_balance >= 0 
        ? 'from-indigo-500/20 to-purple-500/20' 
        : 'from-red-500/20 to-orange-500/20',
      iconBg: summary.net_balance >= 0 ? 'bg-indigo-500/20' : 'bg-red-500/20',
      iconColor: summary.net_balance >= 0 ? 'text-indigo-400' : 'text-red-400',
      borderColor: summary.net_balance >= 0 ? 'border-indigo-500/30' : 'border-red-500/30',
      glowColor: summary.net_balance >= 0 ? 'shadow-glow' : 'shadow-glow-danger',
    },
    {
      title: 'Transactions',
      value: summary.total_transactions,
      icon: Receipt,
      color: 'purple',
      trend: null,
      gradient: 'from-purple-500/20 to-pink-500/20',
      iconBg: 'bg-purple-500/20',
      iconColor: 'text-purple-400',
      borderColor: 'border-purple-500/30',
      glowColor: 'shadow-glow',
      isCount: true,
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: {
        type: 'spring',
        stiffness: 100,
        damping: 15,
      },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6"
    >
      {cards.map((card, index) => (
        <motion.div
          key={card.title}
          variants={cardVariants}
          whileHover={{ scale: 1.02, y: -5 }}
          className={`
            relative overflow-hidden rounded-2xl
            bg-gradient-to-br ${card.gradient}
            backdrop-blur-xl border ${card.borderColor}
            p-6 group cursor-pointer
            transition-all duration-300
            hover:${card.glowColor}
          `}
        >
          {/* Background pattern */}
          <div className="absolute inset-0 opacity-30">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
          </div>

          {/* Content */}
          <div className="relative z-10">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl ${card.iconBg} flex items-center justify-center transition-transform duration-300 group-hover:scale-110`}>
                <card.icon className={`w-6 h-6 ${card.iconColor}`} />
              </div>
              
              {card.trend && (
                <div className={`
                  flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium
                  ${card.trend === '+' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}
                `}>
                  {card.trend === '+' ? (
                    <ArrowUpRight className="w-3 h-3" />
                  ) : (
                    <ArrowDownRight className="w-3 h-3" />
                  )}
                </div>
              )}
            </div>

            {/* Value */}
            <div className="mb-1">
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: index * 0.1 + 0.3 }}
                className="font-mono text-2xl lg:text-3xl font-bold text-white"
              >
                {card.isCount ? (
                  card.value?.toLocaleString() || '0'
                ) : (
                  formatCompactCurrency(card.value)
                )}
              </motion.span>
            </div>

            {/* Title */}
            <p className="text-white/50 text-sm font-medium">
              {card.title}
            </p>

            {/* Detailed value for currency cards */}
            {!card.isCount && (
              <p className="text-white/30 text-xs font-mono mt-1">
                {formatCurrency(card.value)}
              </p>
            )}
          </div>

          {/* Hover glow effect */}
          <motion.div
            className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${card.glowColor}`}
            style={{ filter: 'blur(20px)', zIndex: -1 }}
          />
        </motion.div>
      ))}
    </motion.div>
  );
};

export default SummaryCards;
