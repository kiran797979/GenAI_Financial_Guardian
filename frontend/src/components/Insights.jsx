import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  AlertTriangle,
  Lightbulb,
  Target,
  ChevronDown,
  ChevronUp,
  Shield,
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
  AlertCircle,
  CheckCircle,
  Info,
} from 'lucide-react';

// AI Summary Component
const AISummary = ({ summary }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass-card p-6 relative overflow-hidden"
    >
      {/* Decorative gradient */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/30 to-purple-500/30 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-indigo-400" />
          </div>
          <h3 className="font-display text-lg font-semibold text-white">AI Analysis Summary</h3>
        </div>

        <p className="text-white/70 text-base leading-relaxed">
          {summary || 'No summary available.'}
        </p>
      </div>
    </motion.div>
  );
};

// Risk Card Component
const RiskCard = ({ risk, index }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getSeverityConfig = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'high':
        return {
          color: 'red',
          bgColor: 'bg-red-500/10',
          borderColor: 'border-red-500/30',
          textColor: 'text-red-400',
          icon: AlertCircle,
          glow: 'shadow-glow-danger',
        };
      case 'medium':
        return {
          color: 'yellow',
          bgColor: 'bg-yellow-500/10',
          borderColor: 'border-yellow-500/30',
          textColor: 'text-yellow-400',
          icon: AlertTriangle,
          glow: 'shadow-glow-warning',
        };
      default:
        return {
          color: 'blue',
          bgColor: 'bg-blue-500/10',
          borderColor: 'border-blue-500/30',
          textColor: 'text-blue-400',
          icon: Info,
          glow: 'shadow-glow',
        };
    }
  };

  const config = getSeverityConfig(risk.severity);
  const IconComponent = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`
        rounded-xl ${config.bgColor} border ${config.borderColor} p-4
        cursor-pointer transition-all duration-300
        hover:${config.glow}
      `}
      onClick={() => setIsExpanded(!isExpanded)}
    >
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-lg ${config.bgColor} flex items-center justify-center flex-shrink-0`}>
          <IconComponent className={`w-5 h-5 ${config.textColor}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-semibold text-white text-sm">{risk.risk_type}</h4>
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${config.bgColor} ${config.textColor}`}>
              {risk.severity}
            </span>
          </div>
          <p className="text-white/50 text-sm mt-1 line-clamp-2">{risk.description}</p>
          
          <AnimatePresence>
            {isExpanded && risk.recommendation && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 pt-3 border-t border-white/10"
              >
                <p className="text-emerald-400 text-sm flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  {risk.recommendation}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <motion.div
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="w-5 h-5 text-white/30" />
        </motion.div>
      </div>
    </motion.div>
  );
};

// Insight Card Component
const InsightCard = ({ insight, index }) => {
  const getIconForCategory = (category) => {
    const icons = {
      'Food & Dining': '🍔',
      'Shopping': '🛍️',
      'Transportation': '🚗',
      'Entertainment': '🎬',
      'Bills & Utilities': '💡',
      'Healthcare': '🏥',
      'Education': '📚',
      'Investment': '📈',
      'Income': '💰',
      'Subscriptions': '📱',
    };
    return icons[category] || '📊';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="glass-card-hover p-4 rounded-xl"
    >
      <div className="flex items-start gap-3">
        <div className="text-2xl">{getIconForCategory(insight.category)}</div>
        <div className="flex-1">
          <h4 className="font-medium text-white text-sm">{insight.category}</h4>
          <p className="text-white/60 text-sm mt-1">{insight.insight}</p>
          {insight.impact && (
            <p className="text-indigo-400 text-xs mt-2 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              {insight.impact}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// Advice Card Component
const AdviceCard = ({ advice, index }) => {
  const getPriorityConfig = (priority) => {
    switch (priority) {
      case 1:
        return { color: 'emerald', icon: Target, label: 'High Priority' };
      case 2:
        return { color: 'indigo', icon: TrendingUp, label: 'Recommended' };
      case 3:
        return { color: 'purple', icon: PiggyBank, label: 'Good to Know' };
      default:
        return { color: 'gray', icon: Lightbulb, label: 'Tip' };
    }
  };

  const config = getPriorityConfig(advice.priority);
  const IconComponent = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.15 }}
      whileHover={{ scale: 1.02 }}
      className={`
        glass-card p-5 rounded-xl border-l-4 
        ${config.color === 'emerald' ? 'border-emerald-500' : ''}
        ${config.color === 'indigo' ? 'border-indigo-500' : ''}
        ${config.color === 'purple' ? 'border-purple-500' : ''}
        ${config.color === 'gray' ? 'border-gray-500' : ''}
      `}
    >
      <div className="flex items-start gap-4">
        <div className={`
          w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0
          ${config.color === 'emerald' ? 'bg-emerald-500/20' : ''}
          ${config.color === 'indigo' ? 'bg-indigo-500/20' : ''}
          ${config.color === 'purple' ? 'bg-purple-500/20' : ''}
          ${config.color === 'gray' ? 'bg-gray-500/20' : ''}
        `}>
          <IconComponent className={`w-6 h-6 
            ${config.color === 'emerald' ? 'text-emerald-400' : ''}
            ${config.color === 'indigo' ? 'text-indigo-400' : ''}
            ${config.color === 'purple' ? 'text-purple-400' : ''}
            ${config.color === 'gray' ? 'text-gray-400' : ''}
          `} />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h4 className="font-display font-semibold text-white">{advice.title}</h4>
            <span className={`
              px-2 py-0.5 rounded-full text-xs font-medium
              ${config.color === 'emerald' ? 'bg-emerald-500/20 text-emerald-400' : ''}
              ${config.color === 'indigo' ? 'bg-indigo-500/20 text-indigo-400' : ''}
              ${config.color === 'purple' ? 'bg-purple-500/20 text-purple-400' : ''}
              ${config.color === 'gray' ? 'bg-gray-500/20 text-gray-400' : ''}
            `}>
              #{advice.priority}
            </span>
          </div>
          <p className="text-white/60 text-sm leading-relaxed">{advice.advice}</p>
          {advice.potential_savings && (
            <div className="mt-3 flex items-center gap-2 text-emerald-400">
              <Wallet className="w-4 h-4" />
              <span className="font-mono text-sm font-semibold">
                Potential Savings: {advice.potential_savings}
              </span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// Main Insights Component
const Insights = ({ aiAnalysis }) => {
  if (!aiAnalysis) return null;

  const { summary, risks, insights, advice } = aiAnalysis;

  return (
    <div className="space-y-8">
      {/* AI Summary */}
      <AISummary summary={summary} />

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risks Column */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-4"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
              <Shield className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-white">Risk Alerts</h3>
              <p className="text-white/50 text-xs">{risks?.length || 0} risks detected</p>
            </div>
          </div>

          {risks && risks.length > 0 ? (
            <div className="space-y-3">
              {risks.map((risk, index) => (
                <RiskCard key={index} risk={risk} index={index} />
              ))}
            </div>
          ) : (
            <div className="glass-card p-6 text-center">
              <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
              <p className="text-white/70">No significant risks detected</p>
              <p className="text-white/40 text-sm">Great financial health!</p>
            </div>
          )}
        </motion.div>

        {/* Insights Column */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="space-y-4"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center">
              <Lightbulb className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-white">Key Insights</h3>
              <p className="text-white/50 text-xs">AI-powered observations</p>
            </div>
          </div>

          {insights && insights.length > 0 ? (
            <div className="grid grid-cols-1 gap-3">
              {insights.map((insight, index) => (
                <InsightCard key={index} insight={insight} index={index} />
              ))}
            </div>
          ) : (
            <div className="glass-card p-6 text-center">
              <Info className="w-12 h-12 text-indigo-400 mx-auto mb-3" />
              <p className="text-white/70">No insights available</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Advice Section - Full Width */}
      {advice && advice.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
              <Target className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-white">Personalized Advice</h3>
              <p className="text-white/50 text-xs">Action items to improve your finances</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {advice.map((item, index) => (
              <AdviceCard key={index} advice={item} index={index} />
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default Insights;
