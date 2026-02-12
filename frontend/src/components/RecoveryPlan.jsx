import React from 'react';
import { motion } from 'framer-motion';
import { 
  Rocket, 
  CheckCircle2, 
  Circle, 
  ArrowRight,
  Target,
  TrendingUp
} from 'lucide-react';

const RecoveryPlan = ({ plan, healthScore }) => {
  if (!plan || plan.length === 0) return null;

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case 'critical':
        return 'border-red-500/30 bg-red-500/10';
      case 'high':
        return 'border-orange-500/30 bg-orange-500/10';
      case 'completed':
        return 'border-emerald-500/30 bg-emerald-500/10';
      default:
        return 'border-white/10 bg-white/5';
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'critical':
        return <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 text-xs">Critical</span>;
      case 'high':
        return <span className="px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400 text-xs">High</span>;
      case 'completed':
        return <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs">Done</span>;
      case 'medium':
        return <span className="px-2 py-0.5 rounded-full bg-yellow-500/20 text-yellow-400 text-xs">Medium</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 text-xs">Normal</span>;
    }
  };

  const completedSteps = plan.filter(p => p.priority === 'completed').length;
  const totalSteps = plan.length;
  const progressPercent = (completedSteps / totalSteps) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl border border-white/10 p-6"
    >
      {/* Background gradient */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full opacity-10 blur-3xl bg-gradient-to-tr from-blue-500 to-indigo-500" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center">
              <Rocket className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-white">Recovery Plan</h3>
              <p className="text-white/50 text-sm">Your path to financial health</p>
            </div>
          </div>
          
          {/* Progress indicator */}
          <div className="text-right">
            <p className="text-white/60 text-xs mb-1">{completedSteps}/{totalSteps} Complete</p>
            <div className="w-24 h-2 rounded-full bg-white/10 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Steps */}
        <div className="space-y-3">
          {plan.map((step, index) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + index * 0.1 }}
              className={`p-4 rounded-xl border ${getPriorityStyle(step.priority)}`}
            >
              <div className="flex items-start gap-4">
                {/* Step number / status */}
                <div className="flex-shrink-0">
                  {step.priority === 'completed' ? (
                    <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                      <span className="text-white/60 font-mono text-sm">{step.step}</span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg">{step.icon}</span>
                    <h4 className="text-white font-medium text-sm">{step.title}</h4>
                    {getPriorityBadge(step.priority)}
                  </div>
                  <p className="text-white/60 text-sm">{step.description}</p>
                </div>

                {/* Arrow */}
                {index < plan.length - 1 && step.priority !== 'completed' && (
                  <ArrowRight className="w-4 h-4 text-white/20 flex-shrink-0 mt-2" />
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Encouragement */}
        {healthScore && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-6 p-4 rounded-xl bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20"
          >
            <div className="flex items-center gap-3">
              <Target className="w-5 h-5 text-indigo-400" />
              <div>
                <p className="text-white/80 text-sm">
                  {healthScore.score >= 65 
                    ? "You're on the right track! Keep building your financial resilience."
                    : healthScore.score >= 40
                      ? "Every step counts. Focus on one goal at a time."
                      : "Start with Step 1. Small changes lead to big improvements."}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default RecoveryPlan;
