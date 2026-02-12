"""
GenAI Financial Guardian - Main Application Entry Point.

An AI-powered system that analyzes bank statements and provides
personalized financial insights, risk detection, and advice.

IMPORTANT: This app is designed to start successfully even if AI services
are unavailable. AI initialization is deferred to first request.
"""

# CRITICAL: Load environment variables FIRST before any other imports
import os
from pathlib import Path
from dotenv import load_dotenv

# Load .env from project root (handles different working directories)
env_path = Path(__file__).parent.parent / ".env"
load_dotenv(dotenv_path=env_path)

# Also try loading from current working directory
load_dotenv()

# Debug: Print startup info
print("=" * 50)
print("🚀 SERVER STARTING...")
print("=" * 50)
print(f"🔑 OPENAI_API_KEY: {'SET' if os.getenv('OPENAI_API_KEY') else 'NOT SET'}")
print(f"🤖 MODEL: {os.getenv('OPENAI_MODEL', 'gpt-4o-mini (default)')}")
print(f"🌐 BASE_URL: {os.getenv('OPENAI_BASE_URL', 'OpenAI default')}")
if os.getenv("OPENAI_API_KEY"):
    key = os.getenv("OPENAI_API_KEY")
    print(f"   Key preview: {key[:10]}...{key[-4:]}")
print("=" * 50)

# DON'T crash if API key missing - just warn (AI will be disabled)
if not os.getenv("OPENAI_API_KEY"):
    print("⚠️  WARNING: OPENAI_API_KEY not set!")
    print("   AI features will be unavailable.")
    print("   Add OPENAI_API_KEY to your .env file to enable AI.")
    print(f"   Checked: {env_path}")
    print("=" * 50)

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

# Configure logging
logging.basicConfig(
    level=logging.INFO if os.getenv("DEBUG", "false").lower() == "true" else logging.WARNING,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan manager."""
    # Startup
    logger.info("🚀 Starting GenAI Financial Guardian...")
    
    # Verify OpenAI API key
    if not os.getenv("OPENAI_API_KEY"):
        logger.warning("⚠️  OPENAI_API_KEY not set. AI features will not work!")
    else:
        logger.info("✅ OpenAI API key configured")
    
    yield
    
    # Shutdown
    logger.info("👋 Shutting down GenAI Financial Guardian...")


# Create FastAPI application
app = FastAPI(
    title="GenAI Financial Guardian",
    description="""
## 🛡️ AI-Powered Bank Statement Analyzer

GenAI Financial Guardian analyzes your bank statements to provide:

- 📊 **Spending Categorization** - Automatic transaction categorization
- 💡 **AI Insights** - Personalized spending analysis
- ⚠️ **Risk Detection** - Identify financial red flags
- 💰 **Smart Advice** - Actionable recommendations

### How to Use

1. Upload your bank statement (CSV or PDF)
2. Receive instant AI-powered financial analysis
3. Get personalized advice to improve your finances

### Supported File Formats
- CSV files with transaction data
- PDF bank statements
    """,
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Handle uncaught exceptions."""
    logger.error(f"Unhandled exception: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error": "Internal server error",
            "detail": str(exc) if os.getenv("DEBUG", "false").lower() == "true" else None
        }
    )


# Import and include routers
from app.routes.analyze import router as analyze_router
app.include_router(analyze_router)


# Root endpoint
@app.get("/", tags=["Root"])
async def root():
    """
    Root endpoint with API information.
    """
    return {
        "name": "GenAI Financial Guardian",
        "version": "1.0.0",
        "description": "AI-powered bank statement analyzer",
        "endpoints": {
            "analyze": "/analyze - POST your bank statement for analysis",
            "docs": "/docs - Interactive API documentation",
            "health": "/analyze/health - Service health check"
        }
    }


@app.get("/health", tags=["Health"])
async def health():
    """
    Application health check.
    """
    return {
        "status": "healthy",
        "version": "1.0.0",
        "openai_configured": bool(os.getenv("OPENAI_API_KEY"))
    }


# Run with uvicorn if executed directly
if __name__ == "__main__":
    import uvicorn
    
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", 8000))
    debug = os.getenv("DEBUG", "false").lower() == "true"
    
    uvicorn.run(
        "app.main:app",
        host=host,
        port=port,
        reload=debug,
        log_level="info" if debug else "warning"
    )
