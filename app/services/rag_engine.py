"""
RAG Engine Service.
Retrieval-Augmented Generation using FAISS and OpenAI embeddings.
"""

import os
from typing import List, Optional
import logging

# Ensure dotenv is loaded (safety check)
from dotenv import load_dotenv
load_dotenv()

from langchain_openai import OpenAIEmbeddings
from langchain_community.vectorstores import FAISS
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document

logger = logging.getLogger(__name__)


class RAGEngine:
    """RAG engine for financial knowledge retrieval."""
    
    def __init__(self, knowledge_path: Optional[str] = None):
        """
        Initialize RAG engine.
        
        Args:
            knowledge_path: Path to knowledge base file
        """
        # Get API key from environment
        api_key = os.getenv("OPENAI_API_KEY")
        if not api_key:
            logger.warning("OPENAI_API_KEY not set - RAG engine will be disabled")
            self.embeddings = None
            self.vector_store = None
            return
        
        try:
            # Initialize embeddings with explicit api_key (modern syntax)
            self.embeddings = OpenAIEmbeddings(
                model=os.getenv("EMBEDDING_MODEL", "text-embedding-3-small"),
                api_key=api_key  # Explicitly pass the API key
            )
        except Exception as e:
            logger.warning(f"Failed to initialize embeddings: {e}")
            self.embeddings = None
            self.vector_store = None
            return
            
        self.vector_store: Optional[FAISS] = None
        self.knowledge_path = knowledge_path or self._get_default_knowledge_path()
        
        # Initialize knowledge base (will fail gracefully if quota exceeded)
        self._load_knowledge_base()
    
    def _get_default_knowledge_path(self) -> str:
        """Get default path to knowledge base file."""
        base_dir = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
        return os.path.join(base_dir, "data", "finance_knowledge.txt")
    
    def _load_knowledge_base(self):
        """Load and embed the financial knowledge base."""
        try:
            if not os.path.exists(self.knowledge_path):
                logger.warning(f"Knowledge base not found at {self.knowledge_path}")
                self._create_default_knowledge_base()
            
            # Read knowledge file
            with open(self.knowledge_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            # Split into chunks
            text_splitter = RecursiveCharacterTextSplitter(
                chunk_size=500,
                chunk_overlap=50,
                separators=["\n\n", "\n", ". ", " ", ""]
            )
            
            chunks = text_splitter.split_text(content)
            
            # Create documents
            documents = [
                Document(page_content=chunk, metadata={"source": "finance_knowledge"})
                for chunk in chunks
            ]
            
            # Create vector store
            self.vector_store = FAISS.from_documents(documents, self.embeddings)
            logger.info(f"Loaded {len(documents)} knowledge chunks into vector store")
            
        except Exception as e:
            logger.error(f"Error loading knowledge base: {str(e)}")
            self.vector_store = None
    
    def _create_default_knowledge_base(self):
        """Create default knowledge base file if not exists."""
        os.makedirs(os.path.dirname(self.knowledge_path), exist_ok=True)
        # File will be created separately
        logger.info("Knowledge base file needs to be created")
    
    def retrieve_context(self, query: str, k: int = 3) -> str:
        """
        Retrieve relevant financial knowledge for a query.
        
        Args:
            query: Search query
            k: Number of results to retrieve
            
        Returns:
            Combined relevant context as string
        """
        if self.vector_store is None:
            logger.warning("Vector store not initialized, returning empty context")
            return ""
        
        try:
            # Similarity search
            docs = self.vector_store.similarity_search(query, k=k)
            
            # Combine results
            context_parts = []
            for doc in docs:
                context_parts.append(doc.page_content)
            
            context = "\n\n".join(context_parts)
            logger.info(f"Retrieved {len(docs)} relevant knowledge chunks")
            return context
            
        except Exception as e:
            logger.error(f"Error retrieving context: {str(e)}")
            return ""
    
    def get_spending_advice_context(self, categories: List[str]) -> str:
        """
        Get advice context for specific spending categories.
        
        Args:
            categories: List of spending categories
            
        Returns:
            Relevant financial advice context
        """
        queries = [
            f"financial advice for {cat} spending" for cat in categories[:3]
        ]
        
        all_context = []
        for query in queries:
            context = self.retrieve_context(query, k=2)
            if context:
                all_context.append(context)
        
        return "\n\n".join(all_context)
    
    def get_risk_assessment_context(self) -> str:
        """
        Get context for financial risk assessment.
        
        Returns:
            Risk assessment related knowledge
        """
        queries = [
            "financial risk warning signs",
            "EMI debt management",
            "subscription cost optimization"
        ]
        
        all_context = []
        for query in queries:
            context = self.retrieve_context(query, k=2)
            if context:
                all_context.append(context)
        
        return "\n\n".join(all_context)
