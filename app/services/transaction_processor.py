"""
Transaction Processor Service.
Categorizes transactions and computes financial summaries.
"""

import pandas as pd
import re
from typing import Dict, List, Tuple
from collections import defaultdict
import logging

from app.models.schemas import (
    Transaction, 
    CategoryBreakdown, 
    MonthlyStats, 
    FinancialSummary,
    TransactionCategory
)
from app.utils.helpers import calculate_percentage, get_month_name

logger = logging.getLogger(__name__)


class TransactionProcessor:
    """Processes and categorizes bank transactions."""
    
    # Category keywords mapping
    CATEGORY_KEYWORDS = {
        TransactionCategory.FOOD: [
            'restaurant', 'cafe', 'coffee', 'pizza', 'burger', 'food', 'eat',
            'swiggy', 'zomato', 'ubereats', 'doordash', 'grubhub', 'mcdonald',
            'starbucks', 'dunkin', 'subway', 'kfc', 'domino', 'dining',
            'groceries', 'grocery', 'supermarket', 'walmart', 'target', 'costco',
            'whole foods', 'trader joe', 'aldi', 'kroger', 'safeway'
        ],
        TransactionCategory.TRAVEL: [
            'uber', 'lyft', 'taxi', 'cab', 'ola', 'grab', 'airline', 'flight',
            'hotel', 'airbnb', 'booking', 'expedia', 'travel', 'trip', 'railway',
            'train', 'bus', 'metro', 'transit', 'parking', 'toll', 'gas', 'fuel',
            'petrol', 'diesel', 'shell', 'chevron', 'exxon', 'bp'
        ],
        TransactionCategory.BILLS: [
            'electricity', 'electric', 'power', 'water', 'gas bill', 'utility',
            'internet', 'wifi', 'broadband', 'phone', 'mobile', 'telecom',
            'verizon', 'at&t', 'tmobile', 't-mobile', 'comcast', 'spectrum',
            'rent', 'mortgage', 'insurance', 'tax', 'municipal'
        ],
        TransactionCategory.SUBSCRIPTIONS: [
            'netflix', 'spotify', 'apple', 'google play', 'amazon prime',
            'hulu', 'disney', 'hbo', 'youtube', 'microsoft', 'adobe',
            'subscription', 'membership', 'premium', 'monthly', 'annual',
            'gym', 'fitness', 'peloton', 'audible', 'kindle'
        ],
        TransactionCategory.SHOPPING: [
            'amazon', 'flipkart', 'ebay', 'etsy', 'shopify', 'mall', 'store',
            'retail', 'fashion', 'clothing', 'shoes', 'electronics', 'furniture',
            'ikea', 'home depot', 'lowes', 'best buy', 'apple store',
            'nike', 'adidas', 'zara', 'h&m', 'nordstrom', 'macy'
        ],
        TransactionCategory.EMI: [
            'emi', 'loan', 'installment', 'credit card', 'payment', 'finance',
            'auto loan', 'car loan', 'home loan', 'personal loan', 'student loan',
            'lending', 'bajaj', 'hdfc loan', 'icici loan', 'mortgage payment'
        ],
        TransactionCategory.INCOME: [
            'salary', 'payroll', 'wages', 'income', 'deposit', 'credit',
            'refund', 'cashback', 'dividend', 'interest earned', 'bonus',
            'reimbursement', 'transfer from', 'received from'
        ],
        TransactionCategory.TRANSFER: [
            'transfer', 'neft', 'rtgs', 'imps', 'upi', 'wire', 'zelle',
            'venmo', 'paypal', 'cashapp', 'gpay', 'phonepe', 'paytm'
        ]
    }
    
    def __init__(self):
        """Initialize the transaction processor."""
        pass
    
    def process_transactions(self, df: pd.DataFrame) -> Tuple[List[Transaction], FinancialSummary]:
        """
        Process and categorize all transactions.
        
        Args:
            df: DataFrame with raw transaction data
            
        Returns:
            Tuple of (categorized transactions list, financial summary)
        """
        logger.info(f"Processing {len(df)} transactions")
        
        # Categorize each transaction
        transactions = []
        for _, row in df.iterrows():
            category = self._categorize_transaction(
                row['description'],
                row['transaction_type']
            )
            
            transactions.append(Transaction(
                date=row['date'],
                description=row['description'],
                amount=float(row['amount']),
                transaction_type=row['transaction_type'],
                category=category
            ))
        
        # Compute financial summary
        summary = self._compute_summary(transactions)
        
        return transactions, summary
    
    def _categorize_transaction(self, description: str, transaction_type: str) -> str:
        """
        Categorize a single transaction based on its description.
        
        Args:
            description: Transaction description
            transaction_type: 'debit' or 'credit'
            
        Returns:
            Category name
        """
        description_lower = description.lower()
        
        # Check if it's income (credit transaction)
        if transaction_type == 'credit':
            for keyword in self.CATEGORY_KEYWORDS[TransactionCategory.INCOME]:
                if keyword in description_lower:
                    return TransactionCategory.INCOME.value
            # Default credit to Income if matches salary-like patterns
            if any(word in description_lower for word in ['salary', 'payroll', 'wages']):
                return TransactionCategory.INCOME.value
        
        # Check against all category keywords
        for category, keywords in self.CATEGORY_KEYWORDS.items():
            if category == TransactionCategory.INCOME:
                continue  # Already handled above
            for keyword in keywords:
                if keyword in description_lower:
                    return category.value
        
        # Default category
        return TransactionCategory.OTHER.value
    
    def _compute_summary(self, transactions: List[Transaction]) -> FinancialSummary:
        """
        Compute comprehensive financial summary.
        
        Args:
            transactions: List of categorized transactions
            
        Returns:
            FinancialSummary object
        """
        total_income = 0.0
        total_expense = 0.0
        category_totals: Dict[str, Dict] = defaultdict(lambda: {'amount': 0.0, 'count': 0})
        monthly_data: Dict[str, Dict] = defaultdict(lambda: {'income': 0.0, 'expense': 0.0})
        merchant_totals: Dict[str, float] = defaultdict(float)
        
        for txn in transactions:
            # Calculate totals
            if txn.transaction_type == 'credit':
                total_income += txn.amount
                monthly_key = txn.date[:7]  # YYYY-MM
                monthly_data[monthly_key]['income'] += txn.amount
            else:
                total_expense += txn.amount
                monthly_key = txn.date[:7]
                monthly_data[monthly_key]['expense'] += txn.amount
                
                # Track category breakdown (expenses only)
                category_totals[txn.category]['amount'] += txn.amount
                category_totals[txn.category]['count'] += 1
                
                # Track merchants (using first 2 words of description)
                merchant = ' '.join(txn.description.split()[:2])
                merchant_totals[merchant] += txn.amount
        
        # Build category breakdown
        category_breakdown = []
        for category, data in sorted(category_totals.items(), key=lambda x: x[1]['amount'], reverse=True):
            category_breakdown.append(CategoryBreakdown(
                category=category,
                total_amount=round(data['amount'], 2),
                transaction_count=data['count'],
                percentage=calculate_percentage(data['amount'], total_expense)
            ))
        
        # Build monthly stats
        monthly_stats = []
        for month_key in sorted(monthly_data.keys()):
            data = monthly_data[month_key]
            net_savings = data['income'] - data['expense']
            savings_rate = calculate_percentage(net_savings, data['income']) if data['income'] > 0 else 0
            
            # Format month name
            year, month = month_key.split('-')
            month_name = f"{get_month_name(int(month))} {year}"
            
            monthly_stats.append(MonthlyStats(
                month=month_name,
                total_income=round(data['income'], 2),
                total_expense=round(data['expense'], 2),
                net_savings=round(net_savings, 2),
                savings_rate=savings_rate
            ))
        
        # Top merchants
        top_merchants = [
            {merchant: round(amount, 2)}
            for merchant, amount in sorted(merchant_totals.items(), key=lambda x: x[1], reverse=True)[:10]
        ]
        
        return FinancialSummary(
            total_income=round(total_income, 2),
            total_expense=round(total_expense, 2),
            net_balance=round(total_income - total_expense, 2),
            transaction_count=len(transactions),
            category_breakdown=category_breakdown,
            monthly_stats=monthly_stats,
            top_merchants=top_merchants
        )
    
    def get_category_summary_text(self, summary: FinancialSummary) -> str:
        """
        Generate human-readable category summary for LLM context.
        
        Args:
            summary: Financial summary object
            
        Returns:
            Formatted text summary
        """
        lines = [
            f"Total Income: ₹{summary.total_income:,.2f}",
            f"Total Expenses: ₹{summary.total_expense:,.2f}",
            f"Net Balance: ₹{summary.net_balance:,.2f}",
            f"Total Transactions: {summary.transaction_count}",
            "",
            "Spending by Category:"
        ]
        
        for cat in summary.category_breakdown:
            lines.append(f"  - {cat.category}: ₹{cat.total_amount:,.2f} ({cat.percentage}%) - {cat.transaction_count} transactions")
        
        if summary.monthly_stats:
            lines.append("")
            lines.append("Monthly Breakdown:")
            for month in summary.monthly_stats:
                lines.append(f"  - {month.month}: Income ₹{month.total_income:,.2f}, Expenses ₹{month.total_expense:,.2f}, Savings Rate {month.savings_rate}%")
        
        return "\n".join(lines)
