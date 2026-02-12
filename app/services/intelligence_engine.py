"""
Intelligence Engine v2 - Advanced Financial Analysis.

Provides:
- Financial Health Score v2
- Spending Intelligence
- Anomaly Detection
- Financial Forecasting
- Smart Budget Generation
- Adaptive Advice Engine
- Positive Reinforcement
"""

from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
from collections import Counter, defaultdict
import statistics

from app.models.schemas import (
    FinancialSummary,
    Transaction,
    HealthScoreV2,
    SpendingPattern,
    SpendingIntelligence,
    AnomalyAlert,
    FinancialForecast,
    BudgetPlan,
)


class IntelligenceEngine:
    """Advanced financial intelligence and analysis engine."""
    
    def __init__(self):
        self.micro_transaction_threshold = 100  # ₹100
        self.large_transaction_multiplier = 3  # 3x average = large
        # Consistent emergency fund calculation
        self.BUFFER_1M_MULTIPLIER = 1
        self.BUFFER_3M_MULTIPLIER = 3
        self.BUFFER_6M_MULTIPLIER = 6
        # Realistic caps
        self.MAX_RUNWAY_DAYS = 365
        self.MIN_CONFIDENCE = 40
        self.MAX_CONFIDENCE = 90
    
    def analyze_all(
        self, 
        summary: FinancialSummary, 
        transactions: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """Run all intelligence analyses and return unified risk alerts."""
        # Convert transactions to list of dicts if needed
        tx_list = [t if isinstance(t, dict) else t.dict() for t in transactions]
        
        # Get anomaly alerts
        anomaly_alerts = self.detect_anomalies(summary, tx_list)
        
        # Get AI risk alerts (from ai_analysis if available)
        # Merge them into unified risk_alerts
        risk_alerts = self._merge_risk_alerts(anomaly_alerts, summary)
        
        return {
            "health_score": self.calculate_health_score_v2(summary, tx_list),
            "spending_intelligence": self.analyze_spending_patterns(summary, tx_list),
            "anomaly_alerts": risk_alerts,  # Keep for backward compatibility
            "risk_alerts": risk_alerts,  # New unified field
            "forecast": self.generate_forecast(summary, tx_list),
            "budget_plan": self.generate_budget_plan(summary, tx_list),
        }
    
    def _merge_risk_alerts(
        self, 
        anomaly_alerts: List[AnomalyAlert], 
        summary: FinancialSummary
    ) -> List[AnomalyAlert]:
        """Merge and deduplicate all risk alerts into unified sorted list."""
        all_alerts = list(anomaly_alerts)
        
        # Sort by severity: critical > high > medium > low > info
        severity_order = {"critical": 0, "high": 1, "medium": 2, "low": 3, "info": 4}
        all_alerts.sort(key=lambda x: severity_order.get(x.severity, 5))
        
        # Deduplicate by alert_type (keep first occurrence = highest severity)
        seen_types = set()
        unique_alerts = []
        for alert in all_alerts:
            if alert.alert_type not in seen_types:
                seen_types.add(alert.alert_type)
                unique_alerts.append(alert)
        
        # Limit to top 5 most important alerts
        return unique_alerts[:5]
    
    # ==================== HEALTH SCORE v2 ====================
    
    def calculate_health_score_v2(
        self, 
        summary: FinancialSummary, 
        transactions: List[Dict]
    ) -> HealthScoreV2:
        """
        Calculate Financial Health Score v2 with transparent explanation.
        
        Rules:
        - Base = 40
        - Stable spending → +5
        - Diversified categories → +5  
        - Small transaction variance → +3
        - Negative balance → -20
        - No income → -20
        - Savings rate < 5% → -10
        - Clamp 0-100
        - Confidence = min(90, 40 + transaction_count * 3)
        """
        score = 40  # BASE SCORE
        factors = []
        score_reasons = []
        
        total_income = max(0, summary.total_income)
        total_expense = max(0, summary.total_expense)
        net_balance = summary.net_balance
        tx_count = len(transactions)
        
        # Calculate key metrics
        monthly_expense = total_expense  # Consistent definition
        buffer_1m = monthly_expense * self.BUFFER_1M_MULTIPLIER
        buffer_3m = monthly_expense * self.BUFFER_3M_MULTIPLIER
        
        if total_income > 0:
            savings_rate = ((total_income - total_expense) / total_income * 100)
        else:
            savings_rate = 0
        
        daily_expense = monthly_expense / 30 if monthly_expense > 0 else 1
        emergency_buffer_days = max(0, int(net_balance / daily_expense)) if daily_expense > 0 and net_balance > 0 else 0
        emergency_buffer_days = min(emergency_buffer_days, self.MAX_RUNWAY_DAYS)
        
        # ==================== SCORING RULES ====================
        
        # 1. STABLE SPENDING (+5) - Check variance
        expense_amounts = [t["amount"] for t in transactions if t.get("transaction_type") == "debit" and t.get("amount", 0) > 0]
        is_stable = False
        if expense_amounts and len(expense_amounts) > 3:
            try:
                avg = statistics.mean(expense_amounts)
                cv = statistics.stdev(expense_amounts) / avg if avg > 0 else 0
                if cv < 0.8:  # Coefficient of variation < 80%
                    score += 5
                    is_stable = True
                    factors.append({"label": "✓ Stable spending pattern", "impact": 5, "type": "positive"})
            except:
                pass
        
        # 2. DIVERSIFIED CATEGORIES (+5)
        categories = [c for c in summary.category_breakdown if c.category != "Income"]
        if len(categories) >= 4:
            score += 5
            factors.append({"label": "✓ Diversified spending categories", "impact": 5, "type": "positive"})
        elif len(categories) >= 2:
            score += 2
            factors.append({"label": "Some category diversity", "impact": 2, "type": "neutral"})
        
        # 3. SMALL TRANSACTION VARIANCE (+3) - No extreme outliers
        if expense_amounts and len(expense_amounts) > 3:
            max_tx = max(expense_amounts)
            avg_tx = statistics.mean(expense_amounts) if expense_amounts else 0
            if avg_tx > 0 and max_tx < avg_tx * 4:  # No transaction > 4x average
                score += 3
                factors.append({"label": "✓ No extreme transaction outliers", "impact": 3, "type": "positive"})
        
        # 4. NEGATIVE BALANCE (-20)
        if net_balance < 0:
            score -= 20
            factors.append({"label": "Negative balance", "impact": -20, "type": "negative"})
            score_reasons.append("negative balance")
        elif net_balance > 0:
            score += 10
            factors.append({"label": "✓ Positive balance", "impact": 10, "type": "positive"})
        
        # 5. NO INCOME (-20)
        if total_income == 0:
            score -= 20
            factors.append({"label": "No income detected", "impact": -20, "type": "negative"})
            score_reasons.append("no income detected")
        else:
            score += 15
            factors.append({"label": "✓ Income present", "impact": 15, "type": "positive"})
        
        # 6. SAVINGS RATE < 5% (-10)
        if savings_rate < 5:
            score -= 10
            factors.append({"label": f"Low savings rate ({savings_rate:.1f}%)", "impact": -10, "type": "warning"})
            score_reasons.append(f"savings rate below 5% ({savings_rate:.1f}%)")
        elif savings_rate >= 20:
            score += 15
            factors.append({"label": f"✓ Excellent savings ({savings_rate:.1f}%)", "impact": 15, "type": "positive"})
        elif savings_rate >= 10:
            score += 10
            factors.append({"label": f"✓ Good savings ({savings_rate:.1f}%)", "impact": 10, "type": "positive"})
        else:
            score += 5
            factors.append({"label": f"Moderate savings ({savings_rate:.1f}%)", "impact": 5, "type": "neutral"})
        
        # 7. BUFFER BONUS (+5-10)
        if emergency_buffer_days >= 30:
            score += 10
            factors.append({"label": f"✓ {emergency_buffer_days}+ days buffer", "impact": 10, "type": "positive"})
        elif emergency_buffer_days >= 14:
            score += 5
            factors.append({"label": f"Building buffer: {emergency_buffer_days} days", "impact": 5, "type": "neutral"})
        
        # Clamp score 0-100
        score = max(0, min(100, score))
        
        # CONFIDENCE CALCULATION: min(90, 40 + tx_count * 3)
        confidence = min(self.MAX_CONFIDENCE, self.MIN_CONFIDENCE + tx_count * 3)
        
        # Calculate trend
        trend = "stable"
        if summary.monthly_stats and len(summary.monthly_stats) >= 2:
            recent_savings = summary.monthly_stats[-1].savings_rate
            prev_savings = summary.monthly_stats[-2].savings_rate
            if recent_savings > prev_savings + 5:
                trend = "improving"
            elif recent_savings < prev_savings - 5:
                trend = "declining"
        
        # Generate score_reason explanation
        if score_reasons:
            reason_str = ", ".join(score_reasons)
            if is_stable:
                score_reason = f"Score reduced due to {reason_str}. Stability in spending prevents further drop."
            else:
                score_reason = f"Score reduced due to {reason_str}. Focus on stabilizing finances."
        elif score >= 70:
            score_reason = "Strong financial health with good savings and stable spending patterns."
        elif score >= 50:
            score_reason = "Fair financial health. Building emergency buffer will improve score."
        else:
            score_reason = "Focus on stabilizing cash flow and building emergency savings."
        
        grade, status, color = self._get_grade_status(score)
        
        return HealthScoreV2(
            score=int(score),
            grade=grade,
            status=status,
            trend=trend,
            color=color,
            confidence=confidence,
            factors=factors,
            savings_rate=round(savings_rate, 1),
            emergency_buffer_days=emergency_buffer_days,
            score_reason=score_reason
        )
    
    def _get_grade_status(self, score: int) -> tuple:
        """Get grade, status, and color from score."""
        if score >= 80:
            return "A", "Excellent", "#10b981"
        elif score >= 65:
            return "B", "Good", "#22c55e"
        elif score >= 50:
            return "C", "Fair", "#f59e0b"
        elif score >= 35:
            return "D", "Needs Attention", "#f97316"
        else:
            return "F", "Critical", "#ef4444"
    
    # ==================== SPENDING INTELLIGENCE ====================
    
    def analyze_spending_patterns(
        self, 
        summary: FinancialSummary, 
        transactions: List[Dict]
    ) -> SpendingIntelligence:
        """Analyze spending patterns and generate intelligence."""
        patterns = []
        
        # Filter expense transactions
        expenses = [t for t in transactions if t.get("transaction_type") == "debit"]
        
        if not expenses:
            return SpendingIntelligence(
                patterns=[],
                dominant_category="None",
                most_active_day="N/A",
                avg_transaction_size=0,
                micro_transaction_count=0,
                micro_transaction_total=0,
                merchant_diversity=0,
                spending_consistency="N/A"
            )
        
        # 1. Micro-transactions analysis
        micro_txns = [t for t in expenses if t.get("amount", 0) < self.micro_transaction_threshold]
        micro_total = sum(t.get("amount", 0) for t in micro_txns)
        total_expense = sum(t.get("amount", 0) for t in expenses)
        micro_pct = (micro_total / total_expense * 100) if total_expense > 0 else 0
        
        if micro_pct > 20:
            patterns.append(SpendingPattern(
                pattern_type="micro_transactions",
                description=f"Frequent small transactions (<₹100) accumulate to {micro_pct:.0f}% of expenses",
                frequency=len(micro_txns),
                total_amount=micro_total,
                percentage=micro_pct,
                severity="warning" if micro_pct > 40 else "info"
            ))
        
        # 2. Spending clusters (transactions close in time)
        # Group by date
        by_date = defaultdict(list)
        for t in expenses:
            by_date[t.get("date", "")].append(t)
        
        cluster_days = [d for d, txns in by_date.items() if len(txns) >= 3]
        if cluster_days:
            patterns.append(SpendingPattern(
                pattern_type="spending_clusters",
                description=f"Spending clusters detected on {len(cluster_days)} days with 3+ transactions each",
                frequency=len(cluster_days),
                severity="info"
            ))
        
        # 3. Most active day
        day_counts = Counter()
        for t in expenses:
            try:
                dt = datetime.strptime(t.get("date", ""), "%Y-%m-%d")
                day_counts[dt.strftime("%A")] += 1
            except:
                pass
        
        most_active_day = day_counts.most_common(1)[0][0] if day_counts else "N/A"
        
        # 4. Dominant category
        dominant_category = "Other"
        if summary.category_breakdown:
            dominant_category = summary.category_breakdown[0].category
            dom_pct = summary.category_breakdown[0].percentage
            if dom_pct > 40:
                patterns.append(SpendingPattern(
                    pattern_type="dominant_category",
                    description=f"{dominant_category} dominates your spending at {dom_pct:.0f}%",
                    percentage=dom_pct,
                    severity="warning" if dom_pct > 50 else "info"
                ))
        
        # 5. Merchant repetition
        merchants = [t.get("description", "").split()[0] for t in expenses if t.get("description")]
        merchant_counts = Counter(merchants)
        repeat_merchants = [(m, c) for m, c in merchant_counts.items() if c >= 3]
        
        if repeat_merchants:
            top_merchant, top_count = merchant_counts.most_common(1)[0]
            patterns.append(SpendingPattern(
                pattern_type="merchant_repetition",
                description=f"Frequent transactions at {top_merchant} ({top_count} times)",
                frequency=top_count,
                severity="info"
            ))
        
        # 6. Spending consistency
        if len(expenses) > 5:
            amounts = [t.get("amount", 0) for t in expenses]
            try:
                cv = statistics.stdev(amounts) / statistics.mean(amounts)
                if cv < 0.5:
                    consistency = "consistent"
                elif cv < 1.0:
                    consistency = "variable"
                else:
                    consistency = "erratic"
            except:
                consistency = "N/A"
        else:
            consistency = "N/A"
        
        if consistency == "erratic":
            patterns.append(SpendingPattern(
                pattern_type="erratic_spending",
                description="Your spending amounts vary significantly, making budgeting difficult",
                severity="warning"
            ))
        
        avg_txn = total_expense / len(expenses) if expenses else 0
        
        return SpendingIntelligence(
            patterns=patterns,
            dominant_category=dominant_category,
            most_active_day=most_active_day,
            avg_transaction_size=round(avg_txn, 2),
            micro_transaction_count=len(micro_txns),
            micro_transaction_total=round(micro_total, 2),
            merchant_diversity=len(set(merchants)),
            spending_consistency=consistency
        )
    
    # ==================== ANOMALY DETECTION ====================
    
    def detect_anomalies(
        self, 
        summary: FinancialSummary, 
        transactions: List[Dict]
    ) -> List[AnomalyAlert]:
        """Detect financial anomalies with balanced, constructive tone."""
        alerts = []
        positive_observations = []
        
        expenses = [t for t in transactions if t.get("transaction_type") == "debit"]
        if not expenses:
            return alerts
        
        amounts = [t.get("amount", 0) for t in expenses]
        avg_expense = statistics.mean(amounts) if amounts else 0
        total_expense = sum(amounts)
        
        # 1. Notable large transactions (not "unusual" - neutral framing)
        large_threshold = avg_expense * self.large_transaction_multiplier
        large_txns = [t for t in expenses if t.get("amount", 0) > large_threshold]
        
        # Only flag truly significant ones (top 2 max)
        for t in large_txns[:2]:
            multiplier = t.get('amount', 0) / avg_expense if avg_expense > 0 else 1
            if multiplier > 3:  # Only if 3x+ the average
                alerts.append(AnomalyAlert(
                    alert_type="large_transaction",
                    severity="low",  # Downgraded from medium
                    title="Notable Transaction",
                    description=f"₹{t.get('amount', 0):,.0f} at {t.get('description', 'Unknown')[:25]} - verify if planned",
                    amount=t.get("amount"),
                    recommendation="Review to ensure this was an expected expense",
                    timestamp=t.get("date")
                ))
        
        # 2. Spending pattern insight (not "spike" - neutral)
        by_date = defaultdict(float)
        for t in expenses:
            by_date[t.get("date", "")] += t.get("amount", 0)
        
        if by_date:
            daily_amounts = list(by_date.values())
            avg_daily = statistics.mean(daily_amounts)
            
            # Only flag if significantly above average
            spike_days = [(d, a) for d, a in by_date.items() if a > avg_daily * 2.5]
            if spike_days and len(spike_days) <= 2:  # Isolated events only
                worst_day, worst_amount = max(spike_days, key=lambda x: x[1])
                alerts.append(AnomalyAlert(
                    alert_type="spending_spike",
                    severity="low",
                    title="High Activity Day",
                    description=f"₹{worst_amount:,.0f} spent on {worst_day} - could be bill payment or shopping day",
                    amount=worst_amount,
                    recommendation="Check if this aligns with expected expenses",
                    timestamp=worst_day
                ))
        
        # 3. Transfer observation (info only)
        transfers = [t for t in transactions if t.get("category") == "Transfer" and t.get("transaction_type") == "debit"]
        if len(transfers) > 8:  # Higher threshold
            transfer_total = sum(t.get("amount", 0) for t in transfers)
            alerts.append(AnomalyAlert(
                alert_type="frequent_transfers",
                severity="info",  # Lowest severity
                title="Frequent Transfers",
                description=f"{len(transfers)} transfers (₹{transfer_total:,.0f}) - possibly automated or regular payments",
                amount=transfer_total,
                recommendation="Consider if any can be consolidated"
            ))
        
        # 4. Balance insight (constructive, not alarming)
        daily_expense_rate = total_expense / 30 if total_expense > 0 else 0
        if daily_expense_rate > 0 and summary.net_balance > 0:
            runway_days = min(summary.net_balance / daily_expense_rate, self.MAX_RUNWAY_DAYS)
            
            if runway_days < 7:
                alerts.append(AnomalyAlert(
                    alert_type="balance_watch",
                    severity="medium",  # Not critical unless truly dire
                    title="Low Buffer Alert",
                    description=f"~{int(runway_days)} days of expenses in balance - time to review spending",
                    recommendation="Prioritize essential expenses and pause discretionary spending"
                ))
            elif runway_days < 14:
                alerts.append(AnomalyAlert(
                    alert_type="balance_watch",
                    severity="low",
                    title="Buffer Building Opportunity",
                    description=f"~{int(runway_days)} days buffer - consider building to 30+ days",
                    recommendation="Small cutbacks now can build a stronger cushion"
                ))
        
        # 5. Income observation (helpful, not alarming)
        if summary.total_income == 0:
            alerts.append(AnomalyAlert(
                alert_type="income_note",
                severity="info",  # Info, not high
                title="Income Not Detected",
                description="No income transactions found - may be in a different account",
                recommendation="Ensure income is tracked for complete financial picture"
            ))
        
        # 6. Emergency fund insight (positive framing)
        if summary.net_balance > 0 and summary.total_expense > 0:
            months_covered = summary.net_balance / summary.total_expense
            if months_covered < 1:
                alerts.append(AnomalyAlert(
                    alert_type="emergency_fund",
                    severity="low",
                    title="Emergency Fund Goal",
                    description=f"Balance covers {months_covered:.1f} months - target is 3 months",
                    recommendation="Building to 3 months provides financial security"
                ))
            elif months_covered >= 3:
                # Add positive observation!
                positive_observations.append(AnomalyAlert(
                    alert_type="positive",
                    severity="info",
                    title="✓ Strong Emergency Fund",
                    description=f"Your balance covers {months_covered:.1f} months of expenses - excellent!",
                    recommendation="Consider investing excess for growth"
                ))
        
        # Add positive observations at the end
        alerts.extend(positive_observations)
        
        # Sort: positives last, then by severity
        severity_order = {"critical": 0, "high": 1, "medium": 2, "low": 3, "info": 4}
        alerts.sort(key=lambda x: (0 if x.alert_type != "positive" else 1, severity_order.get(x.severity, 4)))
        
        # Limit to avoid overwhelming (max 5 alerts)
        return alerts[:5]
    
    # ==================== FINANCIAL FORECAST ====================
    
    def generate_forecast(
        self, 
        summary: FinancialSummary, 
        transactions: List[Dict]
    ) -> FinancialForecast:
        """Generate financial projections with realistic clamping."""
        monthly_expense = max(0, summary.total_expense)
        monthly_income = max(0, summary.total_income)
        net_balance = summary.net_balance
        
        # Calculate daily rates safely
        daily_expense = monthly_expense / 30 if monthly_expense > 0 else 0
        monthly_savings = monthly_income - monthly_expense
        
        # Balance runway with realistic caps
        if daily_expense > 0 and net_balance > 0:
            runway_days = min(int(net_balance / daily_expense), self.MAX_RUNWAY_DAYS)
        elif net_balance <= 0:
            runway_days = 0  # No runway if negative balance
        else:
            runway_days = self.MAX_RUNWAY_DAYS  # Max cap for unknown
        
        # Depletion date - only if meaningful
        depletion_date = None
        if runway_days > 0 and runway_days < 180 and monthly_savings < 0:
            depletion_dt = datetime.now() + timedelta(days=runway_days)
            depletion_date = depletion_dt.strftime("%Y-%m-%d")
        
        # Expense trend with safe checks
        expense_trend = "stable"
        if summary.monthly_stats and len(summary.monthly_stats) >= 2:
            recent = summary.monthly_stats[-1].total_expense
            prev = summary.monthly_stats[-2].total_expense
            if prev > 0:
                if recent > prev * 1.1:
                    expense_trend = "increasing"
                elif recent < prev * 0.9:
                    expense_trend = "decreasing"
        
        # Savings projections - only if positive
        savings_30d = max(0, monthly_savings) if monthly_savings > 0 else 0
        savings_90d = max(0, monthly_savings * 3) if monthly_savings > 0 else 0
        
        # Risk warning with balanced tone
        risk_warning = None
        if net_balance <= 0:
            risk_warning = "⚠️ Negative balance - focus on stabilizing cash flow"
        elif runway_days < 7 and runway_days >= 0:
            risk_warning = f"⚠️ Low buffer: {runway_days} days runway remaining"
        elif runway_days < 15:
            risk_warning = f"💡 Consider building buffer - {runway_days} days runway"
        elif monthly_savings < 0 and monthly_income > 0:
            overspend = abs(monthly_savings)
            risk_warning = f"💡 Spending exceeds income by ₹{overspend:,.0f}/month - review discretionary expenses"
        elif monthly_income == 0:
            risk_warning = "💡 No income detected in this statement - ensure income is tracked"
        
        return FinancialForecast(
            projected_monthly_expense=round(monthly_expense, 2),
            projected_monthly_savings=round(monthly_savings, 2),
            balance_runway_days=runway_days,
            risk_warning=risk_warning,
            expense_trend=expense_trend,
            savings_projection_30d=round(savings_30d, 2),
            savings_projection_90d=round(savings_90d, 2),
            depletion_date=depletion_date
        )
    
    # ==================== SMART BUDGET GENERATOR ====================
    
    def generate_budget_plan(
        self, 
        summary: FinancialSummary, 
        transactions: List[Dict]
    ) -> BudgetPlan:
        """
        Generate personalized, adaptive budget recommendations.
        
        RULES:
        - If income == 0: NO SIP, investment, wealth building, portfolio advice
        - Instead suggest: stabilize cash flow, reduce spending, generate income, build buffer
        - Advice adapts dynamically to financial state
        - Use consistent emergency fund calculation
        """
        income = max(0, summary.total_income)
        expense = max(0, summary.total_expense)
        net = summary.net_balance
        
        tips = []
        
        # Determine financial situation
        has_income = income > 0
        has_expense = expense > 0
        is_negative_balance = net < 0
        
        # Safe savings rate calculation
        if income > 0:
            savings_rate = ((income - expense) / income * 100)
        else:
            savings_rate = 0
        
        # ===== CONSISTENT EMERGENCY FUND CALCULATION =====
        monthly_expense = expense  # Use total_expense as monthly_expense
        buffer_1m = monthly_expense * self.BUFFER_1M_MULTIPLIER
        buffer_3m = monthly_expense * self.BUFFER_3M_MULTIPLIER
        buffer_6m = monthly_expense * self.BUFFER_6M_MULTIPLIER
        
        # ===== ADAPTIVE BUDGET CALCULATION =====
        if has_income:
            if expense > income:
                # Deficit mode
                monthly_budget = income * 0.85
                savings_target = 0
            elif savings_rate < 10:
                # Low savings
                monthly_budget = income * 0.8
                savings_target = income * 0.15
            else:
                # Healthy
                monthly_budget = income * 0.75
                savings_target = income * 0.25
        elif has_expense:
            # No income - focus on expense reduction
            monthly_budget = expense * 0.9
            savings_target = 0
        else:
            monthly_budget = 0
            savings_target = 0
        
        daily_budget = monthly_budget / 30 if monthly_budget > 0 else 0
        weekly_budget = monthly_budget / 4 if monthly_budget > 0 else 0
        
        # Emergency fund target - consistent 3 months
        emergency_fund = buffer_3m if expense > 0 else 0
        
        # Category limits
        category_limits = {}
        for cat in summary.category_breakdown:
            if cat.category == "Income":
                continue
            if cat.category in ["Shopping", "Entertainment", "Subscriptions"]:
                limit = cat.total_amount * 0.85
            elif cat.category == "Food & Dining":
                limit = cat.total_amount * 0.9
            else:
                limit = cat.total_amount
            category_limits[cat.category] = round(max(0, limit), 0)
        
        # ===== ADAPTIVE ADVICE ENGINE =====
        
        # CASE 1: No Income - NO investment advice
        if not has_income:
            tips.append("🎯 Priority: Establish income source or track income in this account")
            tips.append("💡 Focus on reducing discretionary spending until income stabilizes")
            if has_expense:
                tips.append(f"📉 Target: Reduce expenses by 10-20% to ₹{expense * 0.85:,.0f}/month")
            tips.append(f"🛡️ Goal: Build 1-month buffer of ₹{buffer_1m:,.0f}")
            # DO NOT add: SIP, investment, wealth building, portfolio
        
        # CASE 2: Negative Balance - Crisis mode
        elif is_negative_balance:
            tips.append("🚨 Priority: Stabilize cash flow - spending exceeds balance")
            tips.append("✂️ Cut all non-essential expenses immediately")
            tips.append("💰 Focus: Every rupee should go to clearing negative balance")
            tips.append(f"🎯 First target: Get balance to ₹0, then build to ₹{buffer_1m:,.0f}")
            # DO NOT add investment advice
        
        # CASE 3: Low Savings Rate (<10%) - Build buffer first
        elif savings_rate < 10:
            tips.append(f"📊 Savings rate is {savings_rate:.1f}% - aim for 20%")
            tips.append(f"🛡️ Build emergency buffer: Target ₹{buffer_1m:,.0f} (1 month)")
            if expense > 0:
                tips.append(f"✂️ Reduce discretionary spending by ₹{expense * 0.1:,.0f}/month")
            # Only suggest savings, not investment
            if income > expense:
                surplus = income - expense
                tips.append(f"💰 Put ₹{surplus:,.0f} surplus into emergency fund first")
        
        # CASE 4: Moderate Savings (10-20%) - Start building
        elif savings_rate < 20:
            tips.append("📊 Good progress! Push savings to 20% for financial strength")
            tips.append(f"🛡️ Emergency fund goal: ₹{buffer_3m:,.0f} (3 months)")
            surplus = income - expense
            if surplus > 3000:
                tips.append(f"💰 Consider recurring deposit with ₹{surplus * 0.5:,.0f}/month")
            tips.append("✅ You're on the right track - keep building!")
        
        # CASE 5: Healthy Savings (20%+) - Can invest
        else:
            tips.append("✅ Excellent savings habit! You're financially stable")
            if net >= buffer_3m:
                tips.append(f"📈 You have 3+ months buffer - consider investment options")
                surplus = income - expense
                if surplus > 5000:
                    tips.append(f"💎 SIP potential: ₹{surplus * 0.5:,.0f}/month in mutual funds")
            else:
                tips.append(f"🛡️ Build to ₹{buffer_3m:,.0f} buffer before investing")
            tips.append("🎯 Focus: Wealth building through consistent investing")
        
        # Category-specific tips (if space)
        if len(tips) < 5 and has_expense:
            for cat in summary.category_breakdown:
                if cat.category == "Subscriptions" and cat.total_amount > 500:
                    tips.append(f"📱 Review subscriptions (₹{cat.total_amount:,.0f}) - cancel unused")
                    break
                if cat.category == "Food & Dining" and cat.percentage > 30:
                    tips.append(f"🍽️ Food is {cat.percentage:.0f}% - meal prep could save ₹{cat.total_amount * 0.2:,.0f}")
                    break
        
        # Cap at 5 tips
        final_tips = tips[:5] if tips else ["💡 Upload a statement for personalized advice"]
        
        return BudgetPlan(
            daily_budget=round(max(0, daily_budget), 0),
            weekly_budget=round(max(0, weekly_budget), 0),
            monthly_budget=round(max(0, monthly_budget), 0),
            savings_target=round(max(0, savings_target), 0),
            emergency_fund_target=round(max(0, emergency_fund), 0),
            category_limits=category_limits,
            tips=final_tips
        )


# Singleton instance
intelligence_engine = IntelligenceEngine()
