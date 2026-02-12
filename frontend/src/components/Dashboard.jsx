import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Download, RefreshCw, Sparkles, Loader2 } from 'lucide-react';
import SummaryCards from './SummaryCards';
import Charts from './Charts';
import HealthScore from './HealthScore';
import Insights from './Insights';
import Transactions from './Transactions';
import ForecastPanel from './ForecastPanel';
import BudgetPanel from './BudgetPanel';
import AlertsPanel from './AlertsPanel';
import SpendingIntelligence from './SpendingIntelligence';
import RecoveryPlan from './RecoveryPlan';
import { generateRecoveryPlan } from '../services/api';

const Dashboard = ({ data, healthScore, onBack }) => {
  // Safe data extraction with defaults
  const safeData = data || {};
  const financial_summary = safeData.financial_summary || {};
  const ai_analysis = safeData.ai_analysis || { summary: '', risks: [], insights: [], advice: [] };
  const transactions = Array.isArray(safeData.transactions) ? safeData.transactions : [];
  const forecast = safeData.forecast || null;
  const budget_plan = safeData.budget_plan || null;
  // Use unified risk_alerts (fallback to anomaly_alerts for compatibility)
  const risk_alerts = Array.isArray(safeData.risk_alerts) 
    ? safeData.risk_alerts 
    : (Array.isArray(safeData.anomaly_alerts) ? safeData.anomaly_alerts : []);
  const spending_intelligence = safeData.spending_intelligence || null;

  // Generate recovery plan
  const recoveryPlan = useMemo(() => {
    return generateRecoveryPlan(financial_summary, healthScore);
  }, [financial_summary, healthScore]);

  // Debug logging
  console.log('📊 Dashboard Data:', {
    financial_summary,
    healthScore,
    forecast,
    budget_plan,
    risk_alerts,
    spending_intelligence,
    recoveryPlan,
  });

  // Loading state
  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-indigo-400 animate-spin mx-auto mb-4" />
          <p className="text-white/60">Loading analysis...</p>
        </div>
      </div>
    );
  }

  // Check if we have critical alerts
  const hasCriticalAlerts = risk_alerts.some(a => a.severity === 'critical');
  // Sort alerts by severity (already done by backend, but ensure)
  const sortedAlerts = [...risk_alerts].sort((a, b) => {
    const order = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
    return (order[a.severity] || 5) - (order[b.severity] || 5);
  });

  return (
    <div className="min-h-screen">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="sticky top-0 z-50 backdrop-blur-xl bg-dark-900/80 border-b border-white/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            {/* Back Button & Title */}
            <div className="flex items-center gap-4">
              <button
                onClick={onBack}
                className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-all"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
                  Financial Analysis
                </h1>
                <p className="text-white/50 text-sm hidden sm:block">
                  AI-powered insights from your statement
                </p>
              </div>
            </div>

            {/* Health Score Badge - Always show with fallback */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
              className="flex items-center gap-3"
            >
              <div className="hidden sm:block text-right">
                <p className="text-white/50 text-xs">Health Score</p>
                <p className="text-white font-semibold">{healthScore?.status || 'Analyzing...'}</p>
              </div>
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center font-display text-2xl font-bold"
                style={{
                  backgroundColor: `${healthScore?.color || '#6366f1'}20`,
                  color: healthScore?.color || '#6366f1',
                  boxShadow: `0 0 20px ${healthScore?.color || '#6366f1'}40`,
                }}
              >
                {healthScore?.grade || '?'}
              </div>
            </motion.div>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Summary Cards */}
          <section>
            <SummaryCards summary={financial_summary} />
          </section>

          {/* Health Score - Full Width - Always render */}
          <section>
            <HealthScore healthData={healthScore} />
          </section>

          {/* Recovery Plan - Show when score < 65 */}
          {healthScore && healthScore.score < 65 && recoveryPlan.length > 0 && (
            <section>
              <RecoveryPlan plan={recoveryPlan} healthScore={healthScore} />
            </section>
          )}

          {/* v2 Intelligence Section */}
          {(forecast || budget_plan || sortedAlerts.length > 0 || spending_intelligence) && (
            <section>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="flex items-center gap-2 mb-6"
              >
                <Sparkles className="w-5 h-5 text-purple-400" />
                <h2 className="font-display text-xl font-semibold text-white">AI Intelligence Suite</h2>
                <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-400 text-xs font-medium">v2</span>
              </motion.div>

              {/* Critical Alerts - Full Width */}
              {hasCriticalAlerts && (
                <div className="mb-6">
                  <AlertsPanel alerts={sortedAlerts.filter(a => a.severity === 'critical')} title="Critical Alerts" />
                </div>
              )}

              {/* Intelligence Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Forecast */}
                {forecast && <ForecastPanel forecast={forecast} />}

                {/* Budget Plan */}
                {budget_plan && <BudgetPanel budgetPlan={budget_plan} />}

                {/* Spending Intelligence */}
                {spending_intelligence && <SpendingIntelligence intelligence={spending_intelligence} />}

                {/* Unified Risk Alerts - single panel (no duplicate anomaly panel) */}
                {sortedAlerts.filter(a => a.severity !== 'critical').length > 0 && (
                  <AlertsPanel 
                    alerts={sortedAlerts.filter(a => a.severity !== 'critical')} 
                    title="Risk Alerts"
                  />
                )}
              </div>
            </section>
          )}

          {/* Charts Grid */}
          <section>
            <Charts summary={financial_summary} />
          </section>

          {/* AI Insights */}
          <section>
            <Insights aiAnalysis={ai_analysis} />
          </section>

          {/* Transactions Table */}
          <section>
            <Transactions transactions={transactions} />
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-white/30 text-sm">
              Powered by GenAI Financial Guardian • AI-driven financial analysis
            </p>
            <div className="flex items-center gap-4">
              <button className="text-white/30 hover:text-white text-sm flex items-center gap-2 transition-colors">
                <Download className="w-4 h-4" />
                Export Report
              </button>
              <button
                onClick={onBack}
                className="text-white/30 hover:text-white text-sm flex items-center gap-2 transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                New Analysis
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Dashboard;
