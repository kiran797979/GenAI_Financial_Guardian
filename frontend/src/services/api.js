import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000';

export const analyzeStatement = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await axios.post(`${API_BASE_URL}/analyze`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    // Debug logging
    console.log('📊 API Response:', response.data);
    
    // Safe parse the response
    const data = safeParseResponse(response.data);
    console.log('✅ Parsed Data:', data);
    
    return data;
  } catch (error) {
    console.error('❌ API Error:', error);
    throw error;
  }
};

// ==================== SAFE DATA PARSER ====================
export const safeParseResponse = (response) => {
  const safe = response || {};
  
  // Safe extract financial summary
  const summary = safe.financial_summary || {};
  const categories = Array.isArray(summary.category_breakdown) ? summary.category_breakdown : [];
  const months = Array.isArray(summary.monthly_stats) ? summary.monthly_stats : [];
  const merchants = Array.isArray(summary.top_merchants) ? summary.top_merchants : [];
  
  // Ensure numeric values with safe defaults
  const safeSummary = {
    total_income: Math.max(0, parseFloat(summary.total_income) || 0),
    total_expense: Math.max(0, parseFloat(summary.total_expense) || 0),
    net_balance: parseFloat(summary.net_balance) || 0,
    transaction_count: parseInt(summary.transaction_count) || 0,
    category_breakdown: categories.map(c => ({
      category: c.category || 'Other',
      total_amount: Math.max(0, parseFloat(c.total_amount) || 0),
      transaction_count: parseInt(c.transaction_count) || 0,
      percentage: Math.max(0, Math.min(100, parseFloat(c.percentage) || 0)),
    })),
    monthly_stats: months.map(m => ({
      month: m.month || 'Unknown',
      total_income: Math.max(0, parseFloat(m.total_income) || 0),
      total_expense: Math.max(0, parseFloat(m.total_expense) || 0),
      net_savings: parseFloat(m.net_savings) || 0,
      savings_rate: parseFloat(m.savings_rate) || 0,
      // Rename for chart compatibility
      income: Math.max(0, parseFloat(m.total_income) || 0),
      expense: Math.max(0, parseFloat(m.total_expense) || 0),
    })),
    top_merchants: merchants.map(m => ({
      merchant: m.merchant || 'Unknown',
      total_amount: Math.max(0, parseFloat(m.total_amount) || 0),
      transaction_count: parseInt(m.transaction_count) || 0,
    })),
  };
  
  // Safe transactions
  const transactions = Array.isArray(safe.transactions) ? safe.transactions : [];
  
  // Safe AI analysis
  const aiAnalysis = safe.ai_analysis || {
    summary: 'Analysis in progress...',
    risks: [],
    insights: [],
    advice: [],
  };
  
  // Safe v2 features with clamp for impossible values
  const healthScore = safeParseHealthScore(safe.health_score);
  const forecast = safeParseForcast(safe.forecast);
  const budgetPlan = safe.budget_plan || null;
  
  // UNIFIED RISK ALERTS - merge anomaly_alerts and risk_alerts
  const anomalyAlerts = Array.isArray(safe.anomaly_alerts) ? safe.anomaly_alerts : [];
  const riskAlerts = Array.isArray(safe.risk_alerts) ? safe.risk_alerts : anomalyAlerts;
  // Use risk_alerts if available (new unified), fallback to anomaly_alerts
  const unifiedAlerts = riskAlerts.length > 0 ? riskAlerts : anomalyAlerts;
  
  const spendingIntelligence = safe.spending_intelligence || null;
  
  return {
    ...safe,
    financial_summary: safeSummary,
    transactions,
    ai_analysis: aiAnalysis,
    health_score: healthScore,
    forecast,
    budget_plan: budgetPlan,
    anomaly_alerts: unifiedAlerts,  // Keep for backward compatibility
    risk_alerts: unifiedAlerts,      // New unified field
    spending_intelligence: spendingIntelligence,
  };
};

// Safe parse health score with clamping and score_reason
const safeParseHealthScore = (score) => {
  if (!score) return null;
  
  const parsedScore = Math.max(0, Math.min(100, parseInt(score.score) || 0));
  const txCount = score.transaction_count || 10;
  // Confidence: min(90, 40 + tx_count * 3)
  const calculatedConfidence = Math.min(90, 40 + txCount * 3);
  
  return {
    ...score,
    score: parsedScore,
    confidence: Math.max(40, Math.min(90, parseFloat(score.confidence) || calculatedConfidence)),
    savings_rate: parseFloat(score.savings_rate) || 0,
    emergency_buffer_days: Math.max(0, parseInt(score.emergency_buffer_days) || 0),
    score_reason: score.score_reason || generateScoreReason(parsedScore, score),
  };
};

// Generate score reason if not provided by backend
const generateScoreReason = (score, data) => {
  const reasons = [];
  
  if (data?.savings_rate < 5) reasons.push('low savings rate');
  if (data?.emergency_buffer_days < 7) reasons.push('limited buffer');
  
  if (reasons.length > 0) {
    return `Score affected by ${reasons.join(' and ')}. Focus on stabilizing finances.`;
  }
  
  if (score >= 70) return 'Strong financial health with good savings patterns.';
  if (score >= 50) return 'Fair financial health. Building buffer will improve score.';
  return 'Focus on stabilizing cash flow and reducing discretionary spending.';
};

// Safe parse forecast with realistic clamping
const safeParseForcast = (forecast) => {
  if (!forecast) return null;
  
  let runwayDays = parseInt(forecast.balance_runway_days) || 0;
  // Clamp impossible values
  if (runwayDays < 0) runwayDays = 0;
  if (runwayDays > 365) runwayDays = 365; // Max 1 year shown
  
  return {
    ...forecast,
    projected_monthly_expense: Math.max(0, parseFloat(forecast.projected_monthly_expense) || 0),
    projected_monthly_savings: parseFloat(forecast.projected_monthly_savings) || 0,
    balance_runway_days: runwayDays,
    savings_projection_30d: Math.max(0, parseFloat(forecast.savings_projection_30d) || 0),
    savings_projection_90d: Math.max(0, parseFloat(forecast.savings_projection_90d) || 0),
  };
};

// Calculate Financial Health Score v2 (enhanced with safe fallback)
export const calculateHealthScore = (summary, transactions, backendScore = null) => {
  // Debug
  console.log('🏥 Calculating Health Score:', { summary, backendScore });
  
  // If backend provides valid health_score, use it (preferred)
  if (backendScore && backendScore.score !== undefined) {
    const txCount = transactions?.length || 10;
    const calculatedConfidence = Math.min(90, 40 + txCount * 3);
    
    const score = {
      score: Math.max(0, Math.min(100, backendScore.score || 0)),
      grade: backendScore.grade || 'C',
      status: backendScore.status || 'Fair',
      trend: backendScore.trend || 'stable',
      color: backendScore.color || '#f59e0b',
      confidence: Math.max(40, Math.min(90, backendScore.confidence || calculatedConfidence)),
      factors: Array.isArray(backendScore.factors) ? backendScore.factors : [],
      savingsRate: String(backendScore.savings_rate ?? '0'),
      emergencyBufferDays: Math.max(0, backendScore.emergency_buffer_days || 0),
      score_reason: backendScore.score_reason || null,
      positiveFactors: [], // Will be computed below
    };
    
    // Add positive reinforcements
    score.positiveFactors = generatePositiveFactors(summary, transactions);
    
    console.log('✅ Using backend score:', score);
    return score;
  }

  // Fallback calculation if backend doesn't provide score
  console.log('⚠️ No backend score, calculating client-side');
  return computeClientSideHealthScore(summary, transactions);
};

// Generate positive factors regardless of score
const generatePositiveFactors = (summary, transactions) => {
  const positives = [];
  
  if (!summary) return positives;
  
  // Positive: Tracking behavior
  if (transactions && transactions.length > 5) {
    positives.push({ label: '📊 Active financial tracking', type: 'positive' });
  }
  
  // Positive: Spending consistency check
  if (transactions && transactions.length > 3) {
    const expenses = transactions.filter(t => t.transaction_type === 'debit');
    if (expenses.length > 3) {
      const amounts = expenses.map(t => t.amount || 0);
      const avg = amounts.reduce((a, b) => a + b, 0) / amounts.length;
      const maxTx = Math.max(...amounts);
      // No extreme outliers = consistent
      if (maxTx < avg * 4) {
        positives.push({ label: '✅ No extreme spending outliers', type: 'positive' });
      }
    }
  }
  
  // Positive: Category diversity
  const categories = summary.category_breakdown || [];
  if (categories.length >= 4) {
    positives.push({ label: '📁 Diversified spending categories', type: 'positive' });
  }
  
  // Positive: Has some balance
  if (summary.net_balance > 0) {
    positives.push({ label: '💰 Positive account balance', type: 'positive' });
  }
  
  return positives;
};

// Client-side health score calculation (fallback) - matches backend logic
const computeClientSideHealthScore = (summary, transactions) => {
  // BASE SCORE = 40 (matching backend)
  let score = 40;
  let factors = [];
  let scoreReasons = [];
  const txCount = transactions?.length || 0;

  if (!summary) {
    return { 
      score: 0, 
      grade: 'N/A', 
      status: 'No Data', 
      trend: 'stable',
      color: '#6b7280', 
      confidence: 0,
      factors: [],
      savingsRate: '0',
      emergencyBufferDays: 0,
      score_reason: 'No data available for analysis.',
      positiveFactors: [],
    };
  }

  const { total_income, total_expense, net_balance } = summary;
  
  // Safe calculations
  const savingsRate = total_income > 0 
    ? ((total_income - total_expense) / total_income) * 100
    : 0;
  
  const dailyExpense = total_expense > 0 ? total_expense / 30 : 1;
  const emergencyBufferDays = Math.min(
    365,
    dailyExpense > 0 && net_balance > 0 ? Math.floor(net_balance / dailyExpense) : 0
  );

  // ===== SCORING RULES (matching backend) =====
  
  // 1. STABLE SPENDING (+5)
  const expenses = transactions?.filter(t => t.transaction_type === 'debit') || [];
  const amounts = expenses.map(t => t.amount || 0).filter(a => a > 0);
  if (amounts.length > 3) {
    const avg = amounts.reduce((a, b) => a + b, 0) / amounts.length;
    const variance = amounts.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / amounts.length;
    const stdDev = Math.sqrt(variance);
    const cv = avg > 0 ? stdDev / avg : 0;
    if (cv < 0.8) {
      score += 5;
      factors.push({ label: '✓ Stable spending pattern', impact: 5, type: 'positive' });
    }
  }

  // 2. DIVERSIFIED CATEGORIES (+5)
  const categories = (summary.category_breakdown || []).filter(c => c.category !== 'Income');
  if (categories.length >= 4) {
    score += 5;
    factors.push({ label: '✓ Diversified spending categories', impact: 5, type: 'positive' });
  } else if (categories.length >= 2) {
    score += 2;
    factors.push({ label: 'Some category diversity', impact: 2, type: 'neutral' });
  }

  // 3. SMALL TRANSACTION VARIANCE (+3)
  if (amounts.length > 3) {
    const maxTx = Math.max(...amounts);
    const avgTx = amounts.reduce((a, b) => a + b, 0) / amounts.length;
    if (avgTx > 0 && maxTx < avgTx * 4) {
      score += 3;
      factors.push({ label: '✓ No extreme transaction outliers', impact: 3, type: 'positive' });
    }
  }

  // 4. NEGATIVE BALANCE (-20)
  if (net_balance < 0) {
    score -= 20;
    factors.push({ label: 'Negative balance', impact: -20, type: 'negative' });
    scoreReasons.push('negative balance');
  } else if (net_balance > 0) {
    score += 10;
    factors.push({ label: '✓ Positive balance', impact: 10, type: 'positive' });
  }

  // 5. NO INCOME (-20)
  if (total_income === 0) {
    score -= 20;
    factors.push({ label: 'No income detected', impact: -20, type: 'negative' });
    scoreReasons.push('no income detected');
  } else {
    score += 15;
    factors.push({ label: '✓ Income present', impact: 15, type: 'positive' });
  }

  // 6. SAVINGS RATE < 5% (-10)
  if (savingsRate < 5) {
    score -= 10;
    factors.push({ label: `Low savings rate (${savingsRate.toFixed(1)}%)`, impact: -10, type: 'warning' });
    scoreReasons.push(`savings rate below 5%`);
  } else if (savingsRate >= 20) {
    score += 15;
    factors.push({ label: `✓ Excellent savings (${savingsRate.toFixed(1)}%)`, impact: 15, type: 'positive' });
  } else if (savingsRate >= 10) {
    score += 10;
    factors.push({ label: `✓ Good savings (${savingsRate.toFixed(1)}%)`, impact: 10, type: 'positive' });
  } else {
    score += 5;
    factors.push({ label: `Moderate savings (${savingsRate.toFixed(1)}%)`, impact: 5, type: 'neutral' });
  }

  // 7. BUFFER BONUS (+5-10)
  if (emergencyBufferDays >= 30) {
    score += 10;
    factors.push({ label: `✓ ${emergencyBufferDays}+ days buffer`, impact: 10, type: 'positive' });
  } else if (emergencyBufferDays >= 14) {
    score += 5;
    factors.push({ label: `Building buffer: ${emergencyBufferDays} days`, impact: 5, type: 'neutral' });
  }

  // Clamp score 0-100
  score = Math.max(0, Math.min(100, Math.round(score)));
  
  // CONFIDENCE: min(90, 40 + tx_count * 3)
  const confidence = Math.min(90, 40 + txCount * 3);

  // Calculate trend from monthly stats
  let trend = 'stable';
  const months = summary.monthly_stats || [];
  if (months.length >= 2) {
    const recent = months[months.length - 1].savings_rate || 0;
    const prev = months[months.length - 2].savings_rate || 0;
    if (recent > prev + 5) trend = 'improving';
    else if (recent < prev - 5) trend = 'declining';
  }

  // Generate score_reason
  let score_reason;
  if (scoreReasons.length > 0) {
    score_reason = `Score reduced due to ${scoreReasons.join(' and ')}. Focus on stabilizing finances.`;
  } else if (score >= 70) {
    score_reason = 'Strong financial health with good savings and stable spending patterns.';
  } else if (score >= 50) {
    score_reason = 'Fair financial health. Building emergency buffer will improve score.';
  } else {
    score_reason = 'Focus on stabilizing cash flow and building emergency savings.';
  }

  // Determine grade and status
  let grade, status, color;
  if (score >= 80) {
    grade = 'A'; status = 'Excellent'; color = '#10b981';
  } else if (score >= 65) {
    grade = 'B'; status = 'Good'; color = '#22c55e';
  } else if (score >= 50) {
    grade = 'C'; status = 'Fair'; color = '#f59e0b';
  } else if (score >= 35) {
    grade = 'D'; status = 'Needs Attention'; color = '#f97316';
  } else {
    grade = 'F'; status = 'Critical'; color = '#ef4444';
  }

  const result = { 
    score, 
    grade,
    status, 
    trend,
    color, 
    confidence,
    factors, 
    savingsRate: savingsRate.toFixed(1),
    emergencyBufferDays,
    score_reason,
    positiveFactors: generatePositiveFactors(summary, transactions),
  };
  
  console.log('✅ Client-side score:', result);
  return result;
};

// ==================== RECOVERY PLAN GENERATOR ====================
export const generateRecoveryPlan = (summary, healthScore) => {
  const plan = [];
  const score = healthScore?.score || 50;
  const hasIncome = (summary?.total_income || 0) > 0;
  const netBalance = summary?.net_balance || 0;
  const monthlyExpense = summary?.total_expense || 0;
  
  // Step 1: Immediate action based on severity
  if (score < 35) {
    plan.push({
      step: 1,
      title: 'Stop Non-Essential Spending',
      description: 'Immediately pause all discretionary purchases - shopping, subscriptions, dining out.',
      priority: 'critical',
      icon: '🛑',
    });
  } else if (score < 50) {
    plan.push({
      step: 1,
      title: 'Review & Cut Discretionary Spending',
      description: 'Identify and reduce unnecessary expenses by 20%.',
      priority: 'high',
      icon: '✂️',
    });
  } else {
    plan.push({
      step: 1,
      title: 'Maintain Good Habits',
      description: 'Continue your current spending discipline.',
      priority: 'normal',
      icon: '✅',
    });
  }
  
  // Step 2: Income stabilization
  if (!hasIncome) {
    plan.push({
      step: 2,
      title: 'Establish Income Source',
      description: 'Ensure regular income is deposited to this account. Consider additional income streams.',
      priority: 'critical',
      icon: '💼',
    });
  } else if (netBalance < monthlyExpense) {
    plan.push({
      step: 2,
      title: 'Increase Income or Reduce Expenses',
      description: 'Your expenses exceed your safety buffer. Look for ways to earn more or spend less.',
      priority: 'high',
      icon: '📈',
    });
  } else {
    plan.push({
      step: 2,
      title: 'Optimize Income Usage',
      description: 'Allocate income using 50/30/20 rule: needs, wants, savings.',
      priority: 'normal',
      icon: '💰',
    });
  }
  
  // Step 3: 1-month buffer
  const hasOneMonthBuffer = netBalance >= monthlyExpense;
  plan.push({
    step: 3,
    title: hasOneMonthBuffer ? '1-Month Buffer ✓' : 'Build 1-Month Buffer',
    description: hasOneMonthBuffer 
      ? `You have ${Math.floor(netBalance / (monthlyExpense || 1))} months of expenses covered.`
      : `Target: ₹${(monthlyExpense || 10000).toLocaleString('en-IN')} emergency fund.`,
    priority: hasOneMonthBuffer ? 'completed' : 'high',
    icon: hasOneMonthBuffer ? '✅' : '🎯',
  });
  
  // Step 4: 3-month buffer
  const hasThreeMonthBuffer = netBalance >= monthlyExpense * 3;
  plan.push({
    step: 4,
    title: hasThreeMonthBuffer ? '3-Month Buffer ✓' : 'Build 3-Month Buffer',
    description: hasThreeMonthBuffer
      ? 'Excellent! You have a solid emergency fund.'
      : `Target: ₹${((monthlyExpense || 10000) * 3).toLocaleString('en-IN')} for financial security.`,
    priority: hasThreeMonthBuffer ? 'completed' : 'medium',
    icon: hasThreeMonthBuffer ? '🏆' : '🎯',
  });
  
  return plan;
};

// Format currency (INR)
export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined || isNaN(amount)) return '₹0.00';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(amount);
};

// Format compact currency
export const formatCompactCurrency = (amount) => {
  if (amount === null || amount === undefined || isNaN(amount)) return '₹0';
  const absAmount = Math.abs(amount);
  if (absAmount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)}Cr`;
  } else if (absAmount >= 100000) {
    return `₹${(amount / 100000).toFixed(2)}L`;
  } else if (absAmount >= 1000) {
    return `₹${(amount / 1000).toFixed(1)}K`;
  }
  return formatCurrency(amount);
};

// Format percentage
export const formatPercentage = (value) => {
  if (value === null || value === undefined || isNaN(value)) return '0.0%';
  return `${parseFloat(value).toFixed(1)}%`;
};

