"""
Pydantic schemas for request/response models.
Defines all data structures used throughout the application.
"""

from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import date
from enum import Enum


class TransactionCategory(str, Enum):
    """Spending categories for transactions."""
    FOOD = "Food"
    TRAVEL = "Travel"
    BILLS = "Bills"
    SUBSCRIPTIONS = "Subscriptions"
    SHOPPING = "Shopping"
    EMI = "EMI"
    INCOME = "Income"
    TRANSFER = "Transfer"
    OTHER = "Other"


class Transaction(BaseModel):
    """Single transaction record."""
    date: str
    description: str
    amount: float
    transaction_type: str = Field(..., description="debit or credit")
    category: Optional[str] = None
    
    class Config:
        json_schema_extra = {
            "example": {
                "date": "2024-01-15",
                "description": "AMAZON PURCHASE",
                "amount": 49.99,
                "transaction_type": "debit",
                "category": "Shopping"
            }
        }


class CategoryBreakdown(BaseModel):
    """Spending breakdown by category."""
    category: str
    total_amount: float
    transaction_count: int
    percentage: float


class MonthlyStats(BaseModel):
    """Monthly financial statistics."""
    month: str
    total_income: float
    total_expense: float
    net_savings: float
    savings_rate: float


class FinancialSummary(BaseModel):
    """Complete financial summary from transaction analysis."""
    total_income: float
    total_expense: float
    net_balance: float
    transaction_count: int
    category_breakdown: List[CategoryBreakdown]
    monthly_stats: List[MonthlyStats]
    top_merchants: List[Dict[str, Any]]


class RiskItem(BaseModel):
    """Identified financial risk."""
    risk_type: str
    severity: str = Field(..., description="low, medium, high, or critical")
    description: str
    recommendation: str


class InsightItem(BaseModel):
    """Financial insight from analysis."""
    category: str
    insight: str
    impact: str


class AdviceItem(BaseModel):
    """Personalized financial advice."""
    priority: int
    title: str
    advice: str
    potential_savings: Optional[str] = None


class AIAnalysisResult(BaseModel):
    """Complete AI analysis response."""
    summary: str
    risks: List[RiskItem]
    insights: List[InsightItem]
    advice: List[AdviceItem]


# ==================== NEW v2 MODELS ====================

class HealthScoreV2(BaseModel):
    """Enhanced Financial Health Score v2."""
    score: int = Field(..., ge=0, le=100)
    grade: str = Field(..., description="A, B, C, D, or F")
    status: str
    trend: str = Field(..., description="improving, declining, or stable")
    color: str
    confidence: float = Field(..., ge=0, le=100)
    factors: List[Dict[str, Any]]
    savings_rate: float
    emergency_buffer_days: int
    score_reason: Optional[str] = Field(None, description="Human-readable explanation of the score")


class SpendingPattern(BaseModel):
    """Detected spending pattern."""
    pattern_type: str
    description: str
    frequency: Optional[int] = None
    total_amount: Optional[float] = None
    percentage: Optional[float] = None
    severity: str = "info"


class AnomalyAlert(BaseModel):
    """Anomaly/Risk alert."""
    alert_type: str
    severity: str = Field(..., description="low, medium, high, or critical")
    title: str
    description: str
    amount: Optional[float] = None
    recommendation: str
    timestamp: Optional[str] = None


class FinancialForecast(BaseModel):
    """Financial projections and forecasts."""
    projected_monthly_expense: float
    projected_monthly_savings: float
    balance_runway_days: int
    risk_warning: Optional[str] = None
    expense_trend: str  # increasing, decreasing, stable
    savings_projection_30d: float
    savings_projection_90d: float
    depletion_date: Optional[str] = None


class BudgetPlan(BaseModel):
    """Smart budget recommendations."""
    daily_budget: float
    weekly_budget: float
    monthly_budget: float
    savings_target: float
    emergency_fund_target: float
    category_limits: Dict[str, float]
    tips: List[str]


class SpendingIntelligence(BaseModel):
    """Spending intelligence analysis."""
    patterns: List[SpendingPattern]
    dominant_category: str
    most_active_day: str
    avg_transaction_size: float
    micro_transaction_count: int
    micro_transaction_total: float
    merchant_diversity: int
    spending_consistency: str  # consistent, variable, erratic


class AnalyzeResponse(BaseModel):
    """Final API response combining all analysis."""
    success: bool
    message: str
    financial_summary: Optional[FinancialSummary] = None
    ai_analysis: Optional[AIAnalysisResult] = None
    transactions: Optional[List[Transaction]] = None
    # New v2 fields
    health_score: Optional[HealthScoreV2] = None
    forecast: Optional[FinancialForecast] = None
    budget_plan: Optional[BudgetPlan] = None
    anomaly_alerts: Optional[List[AnomalyAlert]] = None  # Deprecated - use risk_alerts
    risk_alerts: Optional[List[AnomalyAlert]] = None  # Unified risk system
    spending_intelligence: Optional[SpendingIntelligence] = None
    
    class Config:
        json_schema_extra = {
            "example": {
                "success": True,
                "message": "Analysis completed successfully",
                "financial_summary": {
                    "total_income": 5000.00,
                    "total_expense": 3500.00,
                    "net_balance": 1500.00,
                    "transaction_count": 45
                },
                "ai_analysis": {
                    "summary": "Your spending is moderate with room for improvement...",
                    "risks": [],
                    "insights": [],
                    "advice": []
                }
            }
        }


class ErrorResponse(BaseModel):
    """Error response model."""
    success: bool = False
    error: str
    detail: Optional[str] = None
