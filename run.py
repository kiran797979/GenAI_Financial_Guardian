"""
Run script for Financial Guardian.
Execute this file to start the FastAPI server.
"""

import os
import sys

# Ensure we're in the correct directory
script_dir = os.path.dirname(os.path.abspath(__file__))
os.chdir(script_dir)

# Add the current directory to Python path
sys.path.insert(0, script_dir)

# Now start uvicorn
if __name__ == "__main__":
    import uvicorn
    
    # Load environment variables first
    from dotenv import load_dotenv
    load_dotenv()
    
    print("=" * 50)
    print("🔑 OPENAI_API_KEY LOADED:", bool(os.getenv("OPENAI_API_KEY")))
    if os.getenv("OPENAI_API_KEY"):
        key = os.getenv("OPENAI_API_KEY")
        print(f"   Key preview: {key[:8]}...{key[-4:]}")
    print("=" * 50)
    
    uvicorn.run(
        "app.main:app",
        host="127.0.0.1",
        port=8000,
        reload=True
    )
