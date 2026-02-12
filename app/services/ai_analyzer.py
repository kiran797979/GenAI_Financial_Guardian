"""
AI Analyzer Service.
Uses LLM to generate financial insights, detect risks, and provide advice.
Supports OpenAI and OpenRouter (via base_url).

IMPORTANT: This module is designed to fail gracefully if API keys are missing
or if the LLM service is unavailable.
"""

import os
import json
from typing import List, Optional
import logging

# Ensure dotenv is loaded FIRST
from dotenv import load_dotenv
load_dotenv()

logger = logging.getLogger(__name__)

# Lazy imports to prevent crashes at module load time
ChatOpenAI = None
ChatPromptTemplate = None


def _lazy_import_langchain():
    """Lazily import LangChain components to prevent import-time crashes."""
    global ChatOpenAI, ChatPromptTemplate
    if ChatOpenAI is None:
        from langchain_openai import ChatOpenAI as _ChatOpenAI
        from langchain_core.prompts import ChatPromptTemplate as _ChatPromptTemplate
        ChatOpenAI = _ChatOpenAI
        ChatPromptTemplate = _ChatPromptTemplate


from app.models.schemas import (
    Transaction, 
    FinancialSummary,
    AIAnalysisResult,
    RiskItem,
    InsightItem,
    AdviceItem
)

logger = logging.getLogger(__name__)


class AIAnalyzer:
    """AI-powered financial analyzer using LLM."""
    
    def __init__(self):
        """
        Initialize AI analyzer with LLM and RAG engine.
        Fails gracefully if configuration is missing.
        """
        # Get configuration from environment
        api_key = os.getenv("OPENAI_API_KEY")
        base_url = os.getenv("OPENAI_BASE_URL")  # Optional: for OpenRouter support
        model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
        
        # Debug logging
        print("=" * 50)
        print("🚀 INITIALIZING AI ANALYZER...")
        print(f"🔑 OPENAI_API_KEY: {'SET' if api_key else 'NOT SET'}")
        print(f"🤖 USING MODEL: {model}")
        if base_url:
            print(f"🌐 USING BASE URL: {base_url}")
        else:
            print("🌐 USING DEFAULT OpenAI API")
        print("=" * 50)
        
        if not api_key:
            raise ValueError(
                "OPENAI_API_KEY environment variable is not set. "
                "Please add it to your .env file."
            )
        
        # Lazy import LangChain
        _lazy_import_langchain()
        
        # Initialize ChatOpenAI - supports both OpenAI and OpenRouter
        llm_config = {
            "api_key": api_key,
            "model": model,
            "temperature": 0.2,
            "max_tokens": 800,
        }
        
        # Add base_url only if set (for OpenRouter compatibility)
        if base_url:
            llm_config["base_url"] = base_url
        
        try:
            self.llm = ChatOpenAI(**llm_config)
            print("✅ LLM initialized successfully")
        except Exception as e:
            print(f"❌ LLM initialization failed: {e}")
            raise
        
        # Initialize RAG engine (optional, fails gracefully)
        try:
            from app.services.rag_engine import RAGEngine
            self.rag_engine = RAGEngine()
            print("✅ RAG engine initialized")
        except Exception as e:
            print(f"⚠️ RAG engine disabled: {e}")
            self.rag_engine = None
    
    async def analyze(
        self, 
        transactions: List[Transaction], 
        summary: FinancialSummary
    ) -> AIAnalysisResult:
        """
        Perform comprehensive AI analysis on financial data.
        
        Args:
            transactions: List of categorized transactions
            summary: Computed financial summary
            
        Returns:
            AIAnalysisResult with summary, risks, insights, and advice
        """
        logger.info("Starting AI analysis...")
        
        try:
            # Prepare context
            financial_context = self._prepare_financial_context(transactions, summary)
            
            # Get relevant knowledge from RAG (if available)
            rag_context = ""
            risk_context = ""
            
            if self.rag_engine:
                try:
                    categories = [cat.category for cat in summary.category_breakdown[:5]]
                    rag_context = self.rag_engine.get_spending_advice_context(categories)
                    risk_context = self.rag_engine.get_risk_assessment_context()
                except Exception as e:
                    logger.warning(f"RAG retrieval failed: {e}")
            
            # Generate analysis using LLM
            result = await self._generate_analysis(
                financial_context, 
                rag_context, 
                risk_context,
                summary
            )
            
            logger.info("AI analysis completed successfully")
            return result
            
        except Exception as e:
            logger.error(f"Error in AI analysis: {str(e)}")
            # Return a basic result on error
            return AIAnalysisResult(
                summary="Unable to generate detailed analysis. Please check your API key and try again.",
                risks=[],
                insights=[],
                advice=[]
            )
    
    def _prepare_financial_context(
        self, 
        transactions: List[Transaction], 
        summary: FinancialSummary
    ) -> str:
        """
        Prepare financial data as context for LLM.
        
        Args:
            transactions: List of transactions
            summary: Financial summary
            
        Returns:
            Formatted context string
        """
        lines = [
            "=== FINANCIAL OVERVIEW ===",
            f"Total Income: ₹{summary.total_income:,.2f}",
            f"Total Expenses: ₹{summary.total_expense:,.2f}",
            f"Net Balance: ₹{summary.net_balance:,.2f}",
            f"Total Transactions: {summary.transaction_count}",
            "",
            "=== SPENDING BY CATEGORY ==="
        ]
        
        for cat in summary.category_breakdown:
            lines.append(
                f"- {cat.category}: ₹{cat.total_amount:,.2f} ({cat.percentage}%) "
                f"[{cat.transaction_count} transactions]"
            )
        
        # Monthly trends
        if summary.monthly_stats:
            lines.append("")
            lines.append("=== MONTHLY TRENDS ===")
            for month in summary.monthly_stats:
                savings_indicator = "✓" if month.savings_rate > 20 else "⚠" if month.savings_rate > 0 else "✗"
                lines.append(
                    f"- {month.month}: Income ₹{month.total_income:,.2f}, "
                    f"Expenses ₹{month.total_expense:,.2f}, "
                    f"Savings Rate {month.savings_rate}% {savings_indicator}"
                )
        
        # Top merchants
        if summary.top_merchants:
            lines.append("")
            lines.append("=== TOP SPENDING MERCHANTS ===")
            for merchant_dict in summary.top_merchants[:5]:
                for merchant, amount in merchant_dict.items():
                    lines.append(f"- {merchant}: ₹{amount:,.2f}")
        
        # Sample transactions for context
        lines.append("")
        lines.append("=== SAMPLE TRANSACTIONS ===")
        
        # Get some notable transactions
        sorted_txns = sorted(
            [t for t in transactions if t.transaction_type == 'debit'],
            key=lambda x: x.amount,
            reverse=True
        )[:10]
        
        for txn in sorted_txns:
            lines.append(f"- {txn.date}: {txn.description} - ₹{txn.amount:,.2f} [{txn.category}]")
        
        return "\n".join(lines)
    
    async def _generate_analysis(
        self,
        financial_context: str,
        rag_context: str,
        risk_context: str,
        summary: FinancialSummary
    ) -> AIAnalysisResult:
        """
        Generate AI analysis using LLM with retry logic.
        
        Args:
            financial_context: Prepared financial data
            rag_context: Retrieved financial knowledge
            risk_context: Risk-related knowledge
            summary: Financial summary for calculations
            
        Returns:
            Structured AI analysis result
        """
        # Debug: Print config at analysis time
        api_key = os.getenv("OPENAI_API_KEY", "")
        model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
        base_url = os.getenv("OPENAI_BASE_URL", "")
        
        print("=" * 50)
        print("🤖 CALLING LLM FOR ANALYSIS...")
        print(f"   OPENAI KEY: {bool(api_key)}")
        print(f"   BASE URL: {base_url}")
        print(f"   MODEL: {model}")
        print("=" * 50)
        
        # Build the full prompt as a single string (more reliable with OpenRouter)
        full_prompt = f"""You are an expert Indian financial advisor specializing in personal finance, budgeting, and wealth management. Analyze this bank statement data and provide practical, actionable advice.

FINANCIAL DATA:
{financial_context}

ANALYSIS GUIDELINES:
1. **Budget Control**: Identify overspending categories and suggest monthly budget limits
2. **Savings Strategy**: Recommend specific savings targets (emergency fund, investments, goals)
3. **Spending Reduction**: Find areas to cut costs with specific rupee amounts
4. **Risk Mitigation**: Highlight financial vulnerabilities and how to address them

INDIAN CONTEXT:
- Use ₹ (INR) for all amounts
- Consider Indian financial products (FD, RD, PPF, NPS, mutual funds, SIPs)
- Reference Indian expense patterns (rent, groceries, fuel, EMIs, school fees)
- Suggest Indian tax-saving options under 80C, 80D if relevant

RESPONSE FORMAT - Return ONLY this JSON structure:
{{
  "summary": "2-3 sentences about overall financial health, savings rate, and main concern",
  "risks": [
    {{
      "risk_type": "Category (e.g., High EMI Burden, Low Emergency Fund, Overspending)",
      "severity": "low/medium/high",
      "description": "Specific issue with numbers",
      "recommendation": "Concrete action to take"
    }}
  ],
  "insights": [
    {{
      "category": "Spending category name",
      "insight": "Specific observation with amounts",
      "impact": "How this affects financial goals"
    }}
  ],
  "advice": [
    {{
      "priority": 1,
      "title": "Short actionable title",
      "advice": "Detailed practical steps to implement",
      "potential_savings": "₹X per month" or null
    }}
  ]
}}

ADVICE MUST INCLUDE:
- At least 1 budget control tip with specific category limits
- At least 1 savings recommendation with target amount
- At least 1 spending reduction with potential savings in ₹
- Prioritize by impact (priority 1 = most important)

Respond with ONLY valid JSON. No markdown, no explanations.

JSON:"""

        # Try up to 2 times
        max_retries = 2
        last_error = None
        raw_content = ""
        
        for attempt in range(max_retries):
            try:
                print(f"📤 Attempt {attempt + 1}/{max_retries}: Sending request to LLM...")
                
                # Call LLM directly with simple message format
                from langchain_core.messages import HumanMessage
                response = await self.llm.ainvoke([HumanMessage(content=full_prompt)])
                
                # Debug: Print RAW response
                print("📥 RAW LLM RESPONSE:")
                print("-" * 40)
                if hasattr(response, 'content'):
                    raw_content = response.content
                    print(f"Type: AIMessage, Content length: {len(raw_content)}")
                    print(raw_content[:800] if raw_content else "(empty)")
                else:
                    raw_content = str(response)
                    print(f"Type: {type(response)}, Value: {raw_content[:500]}")
                print("-" * 40)
                print(f"📥 Raw LLM Response (first 500 chars):")
                print("-" * 40)
                print(raw_content[:500] if raw_content else "(empty)")
                print("-" * 40)
                
                # Check for empty response
                if not raw_content or len(raw_content.strip()) < 10:
                    print(f"⚠️ Empty or too short response, retrying...")
                    last_error = "Empty response from LLM"
                    import asyncio
                    await asyncio.sleep(1)  # Brief delay before retry
                    continue
                
                # Parse the response
                result = self._parse_llm_response(raw_content, summary)
                if result:
                    print("✅ Successfully parsed LLM response!")
                    return result
                else:
                    print("⚠️ Failed to parse response, retrying...")
                    last_error = "Failed to parse JSON"
                    continue
                    
            except Exception as e:
                last_error = str(e)
                print(f"❌ Attempt {attempt + 1} failed: {e}")
                import traceback
                traceback.print_exc()
                logger.error(f"LLM call attempt {attempt + 1} failed: {e}")
                continue
        
        # All retries failed
        print(f"❌ All {max_retries} attempts failed. Last error: {last_error}")
        print("⚠️ Using fallback analysis...")
        return self._generate_fallback_analysis(summary)
    
    def _parse_llm_response(self, content: str, summary: FinancialSummary) -> Optional[AIAnalysisResult]:
        """
        Parse LLM response content into structured result.
        
        Args:
            content: Raw response content from LLM
            summary: Financial summary for fallback
            
        Returns:
            Parsed AIAnalysisResult or None if parsing fails
        """
        try:
            # Clean the response content
            content = content.strip()
            
            # Remove markdown code blocks if present
            if "```json" in content:
                content = content.split("```json")[1].split("```")[0]
            elif "```" in content:
                parts = content.split("```")
                if len(parts) >= 2:
                    content = parts[1]
                    if content.startswith("json"):
                        content = content[4:]
            
            content = content.strip()
            
            # Try to find JSON object in content
            json_start = content.find('{')
            json_end = content.rfind('}')
            
            if json_start != -1 and json_end != -1:
                content = content[json_start:json_end + 1]
            
            # Parse JSON
            analysis_data = json.loads(content)
            
            print(f"📊 Parsed JSON keys: {list(analysis_data.keys())}")
            
            # Build structured result
            risks = []
            for r in analysis_data.get("risks", []):
                if isinstance(r, dict):
                    risks.append(RiskItem(
                        risk_type=str(r.get("risk_type", "Unknown")),
                        severity=str(r.get("severity", "medium")).lower(),
                        description=str(r.get("description", "")),
                        recommendation=str(r.get("recommendation", ""))
                    ))
            
            insights = []
            for i in analysis_data.get("insights", []):
                if isinstance(i, dict):
                    insights.append(InsightItem(
                        category=str(i.get("category", "General")),
                        insight=str(i.get("insight", "")),
                        impact=str(i.get("impact", ""))
                    ))
            
            advice = []
            for a in analysis_data.get("advice", []):
                if isinstance(a, dict):
                    priority = a.get("priority", 1)
                    if isinstance(priority, str):
                        try:
                            priority = int(priority)
                        except:
                            priority = 1
                    advice.append(AdviceItem(
                        priority=priority,
                        title=str(a.get("title", "")),
                        advice=str(a.get("advice", "")),
                        potential_savings=str(a.get("potential_savings", "")) if a.get("potential_savings") else None
                    ))
            
            summary_text = analysis_data.get("summary", "")
            if not summary_text:
                summary_text = "Analysis complete. Review the insights and advice below."
            
            # Validate we have some content
            if not risks and not insights and not advice:
                print("⚠️ Parsed JSON but no risks/insights/advice found")
                return None
            
            return AIAnalysisResult(
                summary=str(summary_text),
                risks=risks,
                insights=insights,
                advice=sorted(advice, key=lambda x: x.priority) if advice else []
            )
            
        except json.JSONDecodeError as e:
            print(f"❌ JSON parse error: {e}")
            logger.error(f"Failed to parse LLM response as JSON: {e}")
            return None
        except Exception as e:
            print(f"❌ Parse error: {e}")
            logger.error(f"Error parsing LLM response: {e}")
            return None
    
    def _generate_fallback_analysis(self, summary: FinancialSummary) -> AIAnalysisResult:
        """
        Generate basic analysis when LLM parsing fails.
        
        Args:
            summary: Financial summary
            
        Returns:
            Basic AI analysis result
        """
        risks = []
        insights = []
        advice = []
        
        # Basic risk detection
        if summary.total_expense > summary.total_income:
            risks.append(RiskItem(
                risk_type="Negative Cash Flow",
                severity="high",
                description="Your expenses exceed your income this period.",
                recommendation="Review and cut non-essential spending immediately."
            ))
        
        # EMI check
        for cat in summary.category_breakdown:
            if cat.category == "EMI" and cat.percentage > 40:
                risks.append(RiskItem(
                    risk_type="High EMI Burden",
                    severity="high",
                    description=f"EMI payments are {cat.percentage}% of your expenses.",
                    recommendation="Consider debt consolidation or avoid new loans."
                ))
            
            if cat.category == "Subscriptions" and cat.total_amount > 100:
                risks.append(RiskItem(
                    risk_type="Subscription Leak",
                    severity="medium",
                    description=f"You're spending ₹{cat.total_amount:.2f} on subscriptions.",
                    recommendation="Audit subscriptions and cancel unused ones."
                ))
        
        # Top category insight
        if summary.category_breakdown:
            top_cat = summary.category_breakdown[0]
            insights.append(InsightItem(
                category=top_cat.category,
                insight=f"Your highest spending category at ₹{top_cat.total_amount:.2f}",
                impact=f"Represents {top_cat.percentage}% of total expenses - consider setting a monthly budget limit"
            ))
            
            # Add more category insights
            for cat in summary.category_breakdown[1:3]:  # Next 2 categories
                insights.append(InsightItem(
                    category=cat.category,
                    insight=f"Spending ₹{cat.total_amount:.2f} on {cat.category}",
                    impact=f"{cat.percentage}% of expenses across {cat.transaction_count} transactions"
                ))
        
        # Calculate key metrics
        savings_rate = (summary.net_balance / summary.total_income * 100) if summary.total_income > 0 else 0
        emergency_fund_target = summary.total_expense * 6  # 6 months expenses
        monthly_savings_needed = emergency_fund_target / 12
        
        # Risk: Low emergency fund
        if savings_rate < 10:
            risks.append(RiskItem(
                risk_type="Low Emergency Fund",
                severity="high",
                description=f"With only {savings_rate:.1f}% savings rate, you lack financial cushion.",
                recommendation=f"Build emergency fund of ₹{emergency_fund_target:,.0f} (6 months expenses). Start with ₹{monthly_savings_needed:,.0f}/month."
            ))
        
        # Practical advice based on data
        advice_items = []
        
        # 1. Budget Control
        if summary.category_breakdown:
            top_cat = summary.category_breakdown[0]
            suggested_limit = top_cat.total_amount * 0.85  # 15% reduction
            advice_items.append(AdviceItem(
                priority=1,
                title=f"Set {top_cat.category} Budget",
                advice=f"Your {top_cat.category} spending is ₹{top_cat.total_amount:,.2f}. Set a strict monthly budget of ₹{suggested_limit:,.0f} and track every transaction.",
                potential_savings=f"₹{top_cat.total_amount - suggested_limit:,.0f}/month"
            ))
        
        # 2. Savings Strategy
        if savings_rate < 20:
            target_savings = summary.total_income * 0.2
            advice_items.append(AdviceItem(
                priority=2,
                title="Start SIP for Wealth Building",
                advice=f"Your current savings: ₹{summary.net_balance:,.0f}. Target: ₹{target_savings:,.0f} (20% of income). Start a SIP of ₹{target_savings - summary.net_balance:,.0f} in an index fund for long-term growth.",
                potential_savings=f"₹{target_savings - summary.net_balance:,.0f}/month"
            ))
        else:
            advice_items.append(AdviceItem(
                priority=2,
                title="Maximize Tax Savings",
                advice=f"Good savings rate of {savings_rate:.1f}%! Invest in PPF/ELSS to save tax under 80C (up to ₹1.5L). Consider NPS for additional ₹50K deduction.",
                potential_savings="Up to ₹46,800/year in tax"
            ))
        
        # 3. Spending Reduction
        discretionary_categories = ['Food & Dining', 'Shopping', 'Entertainment', 'Subscriptions']
        for cat in summary.category_breakdown:
            if cat.category in discretionary_categories and cat.total_amount > 500:
                reduction = cat.total_amount * 0.2
                advice_items.append(AdviceItem(
                    priority=3,
                    title=f"Reduce {cat.category} Spending",
                    advice=f"Cut {cat.category} by 20%: Avoid impulse purchases, use cashback apps, look for deals. Current: ₹{cat.total_amount:,.0f} → Target: ₹{cat.total_amount - reduction:,.0f}",
                    potential_savings=f"₹{reduction:,.0f}/month"
                ))
                break
        
        # 4. Risk Mitigation
        advice_items.append(AdviceItem(
            priority=4,
            title="Build Emergency Buffer",
            advice=f"Keep ₹{summary.total_expense:,.0f} (1 month expenses) in savings account. Then build to ₹{emergency_fund_target:,.0f} (6 months) in a liquid fund or FD.",
            potential_savings=None
        ))
        
        # 5. Track expenses
        advice_items.append(AdviceItem(
            priority=5,
            title="Use 50-30-20 Budget Rule",
            advice=f"Allocate income: 50% needs (₹{summary.total_income*0.5:,.0f}), 30% wants (₹{summary.total_income*0.3:,.0f}), 20% savings (₹{summary.total_income*0.2:,.0f}). Review weekly.",
            potential_savings=None
        ))
        
        return AIAnalysisResult(
            summary=f"Your total income is ₹{summary.total_income:,.2f} with expenses of ₹{summary.total_expense:,.2f}. "
                    f"Savings rate: {savings_rate:.1f}%. "
                    f"{'Good financial health!' if savings_rate >= 20 else 'Focus on increasing savings to at least 20% of income.'}",
            risks=risks,
            insights=insights,
            advice=sorted(advice_items, key=lambda x: x.priority)[:5]  # Top 5 advice
        )
