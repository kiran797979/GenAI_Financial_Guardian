import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Sparkles, TrendingUp, PieChart, Lock } from 'lucide-react';
import Upload from '../components/Upload';

const Home = ({ onUpload, isLoading }) => {
  const features = [
    {
      icon: Sparkles,
      title: 'AI-Powered Analysis',
      description: 'Advanced LLM analyzes your spending patterns and provides personalized insights',
    },
    {
      icon: Shield,
      title: 'Risk Detection',
      description: 'Automatically identifies financial risks and suspicious activities',
    },
    {
      icon: TrendingUp,
      title: 'Smart Recommendations',
      description: 'Get actionable advice to improve your financial health',
    },
    {
      icon: PieChart,
      title: 'Visual Analytics',
      description: 'Beautiful charts showing your spending breakdown and trends',
    },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated background orbs */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      {/* Background gradient mesh */}
      <div className="absolute inset-0 bg-aurora opacity-50" />

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="py-6 px-4 sm:px-6 lg:px-8"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-glow">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="font-display text-xl font-bold text-white">
                  Financial Guardian
                </h1>
                <p className="text-white/50 text-xs">Powered by GenAI</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-white/30 text-sm">
              <Lock className="w-4 h-4" />
              <span className="hidden sm:inline">Secure & Private</span>
            </div>
          </div>
        </motion.header>

        {/* Main Content */}
        <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
          <div className="w-full max-w-4xl">
            {/* Hero Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-12"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-6"
              >
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span className="text-white/70 text-sm">AI-Powered Financial Analysis</span>
              </motion.div>

              <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold mb-6">
                <span className="text-white">Your Personal</span>
                <br />
                <span className="gradient-text">Financial Guardian</span>
              </h2>

              <p className="text-white/50 text-lg max-w-2xl mx-auto leading-relaxed">
                Upload your bank statement and let our AI analyze your finances.
                Get instant insights, risk alerts, and personalized advice to improve
                your financial health.
              </p>
            </motion.div>

            {/* Upload Component */}
            <Upload onUpload={onUpload} isLoading={isLoading} />

            {/* Features Grid */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-4"
            >
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="glass-card p-5 rounded-xl text-center group cursor-default"
                >
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <feature.icon className="w-6 h-6 text-indigo-400" />
                  </div>
                  <h3 className="font-display font-semibold text-white text-sm mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-white/40 text-xs leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </main>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="py-6 px-4 text-center"
        >
          <p className="text-white/20 text-xs">
            Built with ❤️ for financial wellness • GenAI Financial Guardian © 2026
          </p>
        </motion.footer>
      </div>
    </div>
  );
};

export default Home;
