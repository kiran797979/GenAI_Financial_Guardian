import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AlertTriangle, 
  AlertCircle,
  Info,
  ShieldAlert,
  TrendingUp,
  Zap,
  Clock,
  ChevronRight
} from 'lucide-react';
import { formatCurrency } from '../services/api';

const AlertsPanel = ({ alerts, title = "Risk Alerts" }) => {
  if (!alerts || alerts.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl border border-white/10 p-6"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
            <ShieldAlert className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
            <p className="text-white/50 text-sm">Real-time risk monitoring</p>
          </div>
        </div>
        <div className="text-center py-8">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-8 h-8 text-emerald-400" />
          </div>
          <p className="text-emerald-400 font-medium">All Clear!</p>
          <p className="text-white/50 text-sm mt-1">No risks detected in your finances</p>
        </div>
      </motion.div>
    );
  }

  const getSeverityConfig = (severity) => {
    switch (severity) {
      case 'critical':
        return {
          bg: 'bg-red-500/10',
          border: 'border-red-500/30',
          icon: AlertTriangle,
          iconColor: 'text-red-400',
          badgeBg: 'bg-red-500/20',
          badgeText: 'text-red-400',
        };
      case 'high':
        return {
          bg: 'bg-orange-500/10',
          border: 'border-orange-500/30',
          icon: AlertCircle,
          iconColor: 'text-orange-400',
          badgeBg: 'bg-orange-500/20',
          badgeText: 'text-orange-400',
        };
      case 'medium':
        return {
          bg: 'bg-yellow-500/10',
          border: 'border-yellow-500/30',
          icon: Zap,
          iconColor: 'text-yellow-400',
          badgeBg: 'bg-yellow-500/20',
          badgeText: 'text-yellow-400',
        };
      default:
        return {
          bg: 'bg-blue-500/10',
          border: 'border-blue-500/30',
          icon: Info,
          iconColor: 'text-blue-400',
          badgeBg: 'bg-blue-500/20',
          badgeText: 'text-blue-400',
        };
    }
  };

  const getAlertIcon = (alertType) => {
    switch (alertType) {
      case 'spending_spike':
        return TrendingUp;
      case 'large_transaction':
        return AlertTriangle;
      case 'balance_depletion':
        return Clock;
      default:
        return AlertCircle;
    }
  };

  const criticalAlerts = alerts.filter(a => a.severity === 'critical');
  const otherAlerts = alerts.filter(a => a.severity !== 'critical');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl border border-white/10 p-6"
    >
      {/* Background gradient */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-64 h-64 rounded-full opacity-10 blur-3xl bg-gradient-to-br from-red-500 to-orange-500" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
              <p className="text-white/50 text-sm">AI-detected risks</p>
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            criticalAlerts.length > 0 
              ? 'bg-red-500/20 text-red-400' 
              : 'bg-yellow-500/20 text-yellow-400'
          }`}>
            {alerts.length} Alert{alerts.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Critical Alerts First */}
        <AnimatePresence>
          {criticalAlerts.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mb-4"
            >
              <h4 className="text-red-400 text-xs font-semibold uppercase tracking-wider mb-3 flex items-center gap-2">
                <AlertTriangle className="w-3 h-3" />
                Critical
              </h4>
              <div className="space-y-3">
                {criticalAlerts.map((alert, index) => {
                  const config = getSeverityConfig(alert.severity);
                  const AlertIcon = getAlertIcon(alert.alert_type);
                  
                  return (
                    <motion.div
                      key={`critical-${index}`}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`p-4 rounded-xl ${config.bg} border ${config.border}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-8 h-8 rounded-lg ${config.badgeBg} flex items-center justify-center flex-shrink-0`}>
                          <AlertIcon className={`w-4 h-4 ${config.iconColor}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h5 className="text-white font-medium text-sm truncate">{alert.title}</h5>
                            {alert.amount && (
                              <span className={`font-mono text-xs ${config.badgeText}`}>
                                {formatCurrency(alert.amount)}
                              </span>
                            )}
                          </div>
                          <p className="text-white/60 text-xs mb-2">{alert.description}</p>
                          <div className="flex items-start gap-1.5 text-emerald-400">
                            <ChevronRight className="w-3 h-3 mt-0.5 flex-shrink-0" />
                            <span className="text-xs">{alert.recommendation}</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Other Alerts */}
        {otherAlerts.length > 0 && (
          <div className="space-y-3">
            {criticalAlerts.length > 0 && (
              <h4 className="text-white/40 text-xs font-semibold uppercase tracking-wider mb-3">
                Other Alerts
              </h4>
            )}
            {otherAlerts.slice(0, 5).map((alert, index) => {
              const config = getSeverityConfig(alert.severity);
              const AlertIcon = getAlertIcon(alert.alert_type);
              
              return (
                <motion.div
                  key={`other-${index}`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: (criticalAlerts.length + index) * 0.1 }}
                  className={`p-4 rounded-xl ${config.bg} border ${config.border}`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-lg ${config.badgeBg} flex items-center justify-center flex-shrink-0`}>
                      <AlertIcon className={`w-4 h-4 ${config.iconColor}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h5 className="text-white font-medium text-sm truncate">{alert.title}</h5>
                        <span className={`px-2 py-0.5 rounded-full text-xs ${config.badgeBg} ${config.badgeText}`}>
                          {alert.severity}
                        </span>
                      </div>
                      <p className="text-white/60 text-xs mb-2">{alert.description}</p>
                      {alert.amount && (
                        <p className="text-white/50 text-xs">
                          Amount: <span className="font-mono text-white/70">{formatCurrency(alert.amount)}</span>
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default AlertsPanel;
