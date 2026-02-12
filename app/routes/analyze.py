"""
API Routes for Financial Analysis.
Handles file upload and analysis endpoints.

IMPORTANT: AI services are initialized lazily (on first request)
to prevent server crashes during startup.
"""

import os
import logging
from typing import Optional
from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import JSONResponse

from app.models.schemas import AnalyzeResponse, ErrorResponse, AIAnalysisResult
from app.services.file_parser import FileParser
from app.services.transaction_processor import TransactionProcessor
from app.services.intelligence_engine import intelligence_engine
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from app.services.ai_analyzer import AIAnalyzer

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/analyze", tags=["Analysis"])

# Initialize SAFE services (these don't make API calls)
file_parser = FileParser()
transaction_processor = TransactionProcessor()

# LAZY initialization for AI services (initialized on first request)
_ai_analyzer = None  # type: Optional["AIAnalyzer"]


def get_ai_analyzer():
    """
    Lazy initialization of AIAnalyzer.
    Only creates the analyzer when first needed, not at import time.
    Returns None if initialization fails (graceful degradation).
    """
    global _ai_analyzer
    
    if _ai_analyzer is None:
        try:
            from app.services.ai_analyzer import AIAnalyzer
            _ai_analyzer = AIAnalyzer()
            logger.info("✅ AIAnalyzer initialized successfully")
        except Exception as e:
            logger.error(f"❌ Failed to initialize AIAnalyzer: {e}")
            return None
    
    return _ai_analyzer


# Allowed file extensions
ALLOWED_EXTENSIONS = ['.csv', '.pdf']
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB


@router.post(
    "",
    response_model=AnalyzeResponse,
    responses={
        200: {"description": "Analysis completed successfully"},
        400: {"model": ErrorResponse, "description": "Invalid file or request"},
        500: {"model": ErrorResponse, "description": "Server error"}
    },
    summary="Analyze Bank Statement",
    description="Upload a CSV or PDF bank statement for AI-powered financial analysis."
)
async def analyze_statement(
    file: UploadFile = File(..., description="Bank statement file (CSV or PDF)")
):
    """
    Analyze uploaded bank statement.
    
    This endpoint:
    1. Parses the uploaded CSV/PDF file
    2. Extracts and categorizes transactions
    3. Computes financial summaries
    4. Uses AI to generate insights, risks, and advice
    
    Args:
        file: Uploaded bank statement file
        
    Returns:
        Complete financial analysis with AI insights
    """
    try:
        # Validate file
        if not file.filename:
            raise HTTPException(status_code=400, detail="No filename provided")
        
        # Check file extension
        file_ext = os.path.splitext(file.filename.lower())[1]
        if file_ext not in ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=400, 
                detail=f"Invalid file type. Allowed types: {', '.join(ALLOWED_EXTENSIONS)}"
            )
        
        # Read file content
        content = await file.read()
        
        # Check file size
        if len(content) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=400,
                detail=f"File too large. Maximum size: {MAX_FILE_SIZE // (1024*1024)}MB"
            )
        
        if len(content) == 0:
            raise HTTPException(status_code=400, detail="Empty file uploaded")
        
        logger.info(f"Processing file: {file.filename} ({len(content)} bytes)")
        
        # Step 1: Parse file
        try:
            df = await file_parser.parse_file(content, file.filename)
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))
        
        if df.empty:
            raise HTTPException(
                status_code=400, 
                detail="No transactions found in the uploaded file"
            )
        
        logger.info(f"Parsed {len(df)} transactions from file")
        
        # Step 2: Process and categorize transactions
        transactions, summary = transaction_processor.process_transactions(df)
        
        logger.info(f"Processed transactions. Income: ₹{summary.total_income}, Expenses: ₹{summary.total_expense}")
        
        # Step 3: AI Analysis (with graceful fallback)
        ai_analyzer = get_ai_analyzer()
        
        if ai_analyzer:
            try:
                ai_result = await ai_analyzer.analyze(transactions, summary)
            except Exception as e:
                logger.error(f"AI analysis failed: {e}")
                ai_result = _create_fallback_analysis(summary)
        else:
            logger.warning("AI analyzer not available, using fallback analysis")
            ai_result = _create_fallback_analysis(summary)
        
        # Step 4: Intelligence Engine Analysis (v2 features)
        try:
            # Convert transactions to dict format for intelligence engine
            tx_dicts = [t.dict() if hasattr(t, 'dict') else t for t in transactions]
            intelligence_data = intelligence_engine.analyze_all(summary, tx_dicts)
            logger.info("Intelligence engine analysis completed")
        except Exception as e:
            logger.error(f"Intelligence engine failed: {e}", exc_info=True)
            intelligence_data = {}
        
        # Build response with v2 features
        response = AnalyzeResponse(
            success=True,
            message=f"Successfully analyzed {len(transactions)} transactions",
            financial_summary=summary,
            ai_analysis=ai_result,
            transactions=transactions[:50],  # Return first 50 transactions
            # New v2 fields
            health_score=intelligence_data.get("health_score"),
            forecast=intelligence_data.get("forecast"),
            budget_plan=intelligence_data.get("budget_plan"),
            anomaly_alerts=intelligence_data.get("anomaly_alerts"),
            spending_intelligence=intelligence_data.get("spending_intelligence"),
        )
        
        logger.info("Analysis completed successfully")
        return response
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error processing file: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail=f"An error occurred while processing the file: {str(e)}"
        )


def _create_fallback_analysis(summary) -> AIAnalysisResult:
    """Create a basic analysis when AI is unavailable."""
    from app.models.schemas import RiskItem, InsightItem, AdviceItem
    
    savings_rate = (summary.net_balance / summary.total_income * 100) if summary.total_income > 0 else 0
    
    return AIAnalysisResult(
        summary=f"Basic analysis: Total income ₹{summary.total_income:,.2f}, "
                f"expenses ₹{summary.total_expense:,.2f}, "
                f"savings rate {savings_rate:.1f}%. "
                f"(AI analysis unavailable - using basic mode)",
        risks=[],
        insights=[
            InsightItem(
                category="Overview",
                insight=f"You have {summary.transaction_count} transactions",
                impact=f"Net balance: ₹{summary.net_balance:,.2f}"
            )
        ],
        advice=[
            AdviceItem(
                priority=1,
                title="Review Your Spending",
                advice="Review your category breakdown to identify areas for potential savings.",
                potential_savings=None
            )
        ]
    )


@router.get(
    "/health",
    summary="Health Check",
    description="Check if the analysis service is healthy"
)
async def health_check():
    """Health check endpoint."""
    ai_status = "available" if get_ai_analyzer() else "unavailable"
    return {
        "status": "healthy", 
        "service": "analyze",
        "ai_analyzer": ai_status
    }
