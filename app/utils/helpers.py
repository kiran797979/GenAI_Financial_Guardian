"""
Utility helper functions.
Common utilities used across the application.
"""

import os
import re
from datetime import datetime
from typing import Optional
import logging

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


def get_env_variable(key: str, default: Optional[str] = None) -> str:
    """
    Get environment variable with optional default.
    
    Args:
        key: Environment variable name
        default: Default value if not found
        
    Returns:
        Environment variable value or default
    """
    value = os.getenv(key, default)
    if value is None:
        raise ValueError(f"Environment variable {key} is not set")
    return value


def parse_date(date_string: str) -> Optional[datetime]:
    """
    Parse date string in various formats.
    
    Args:
        date_string: Date string to parse
        
    Returns:
        Parsed datetime object or None
    """
    date_formats = [
        "%Y-%m-%d",
        "%d-%m-%Y",
        "%m/%d/%Y",
        "%d/%m/%Y",
        "%Y/%m/%d",
        "%d %b %Y",
        "%d %B %Y",
        "%b %d, %Y",
        "%B %d, %Y",
    ]
    
    for fmt in date_formats:
        try:
            return datetime.strptime(date_string.strip(), fmt)
        except ValueError:
            continue
    
    logger.warning(f"Could not parse date: {date_string}")
    return None


def clean_amount(amount_str: str, max_value: float = 10000000.0) -> float:
    """
    Clean and parse amount string to float.
    
    Args:
        amount_str: Amount string (may contain currency symbols, commas)
        max_value: Maximum allowed value (default 10M / ₹1 crore)
        
    Returns:
        Cleaned float amount, or 0 if invalid
    """
    if isinstance(amount_str, (int, float)):
        val = float(amount_str)
        return val if 0 <= val <= max_value else 0.0
    
    original = str(amount_str).strip()
    if not original:
        return 0.0
    
    # Remove currency symbols, spaces, and hidden chars
    cleaned = re.sub(r'[₹$€£\s\u00a0\xa0]', '', original)
    
    # Remove commas (both Western 1,000 and Indian 1,00,000 formats)
    cleaned = cleaned.replace(',', '')
    
    # Handle parentheses for negative numbers
    is_negative = False
    if cleaned.startswith('(') and cleaned.endswith(')'):
        is_negative = True
        cleaned = cleaned[1:-1]
    
    # Handle CR/DR suffixes
    cleaned = re.sub(r'(CR|DR|Cr|Dr|cr|dr)\.?$', '', cleaned).strip()
    
    # Extract valid monetary value using regex
    # Match: optional minus, digits, optional decimal with up to 2 digits
    match = re.search(r'^-?([\d]+(?:\.\d{0,2})?)$', cleaned)
    if not match:
        # Try to find a monetary pattern in the string
        match = re.search(r'([\d]{1,10}(?:\.\d{0,2})?)', cleaned)
        if not match:
            return 0.0
    
    try:
        value = float(match.group(1) if match.lastindex else match.group(0))
        if is_negative:
            value = -value
        
        # Validate realistic range (₹0 to ₹1 crore / $10M)
        if abs(value) > max_value:
            logger.warning(f"Amount too large, discarding: {value} from '{original}'")
            return 0.0
        
        return value
    except ValueError:
        logger.warning(f"Could not parse amount: {amount_str}")
        return 0.0


def clean_description(description: str) -> str:
    """
    Clean transaction description.
    
    Args:
        description: Raw transaction description
        
    Returns:
        Cleaned description
    """
    if not description:
        return "Unknown"
    
    # Remove extra whitespace
    cleaned = ' '.join(str(description).split())
    
    # Remove common noise patterns
    noise_patterns = [
        r'\d{16,}',  # Long numbers (card numbers)
        r'REF:\s*\w+',  # Reference numbers
        r'TXN\s*ID:\s*\w+',  # Transaction IDs
    ]
    
    for pattern in noise_patterns:
        cleaned = re.sub(pattern, '', cleaned, flags=re.IGNORECASE)
    
    return cleaned.strip() or "Unknown"


def format_currency(amount: float, currency: str = "₹") -> str:
    """
    Format amount as currency string.
    
    Args:
        amount: Numeric amount
        currency: Currency symbol
        
    Returns:
        Formatted currency string
    """
    if amount < 0:
        return f"-{currency}{abs(amount):,.2f}"
    return f"{currency}{amount:,.2f}"


def calculate_percentage(part: float, total: float) -> float:
    """
    Calculate percentage safely.
    
    Args:
        part: Part value
        total: Total value
        
    Returns:
        Percentage (0-100)
    """
    if total == 0:
        return 0.0
    return round((part / total) * 100, 2)


def truncate_text(text: str, max_length: int = 100) -> str:
    """
    Truncate text to maximum length.
    
    Args:
        text: Text to truncate
        max_length: Maximum length
        
    Returns:
        Truncated text with ellipsis if needed
    """
    if len(text) <= max_length:
        return text
    return text[:max_length - 3] + "..."


def get_month_name(month_number: int) -> str:
    """
    Get month name from number.
    
    Args:
        month_number: Month number (1-12)
        
    Returns:
        Month name
    """
    months = [
        "January", "February", "March", "April",
        "May", "June", "July", "August",
        "September", "October", "November", "December"
    ]
    if 1 <= month_number <= 12:
        return months[month_number - 1]
    return "Unknown"


def is_valid_file_extension(filename: str, allowed_extensions: list) -> bool:
    """
    Check if file has valid extension.
    
    Args:
        filename: Name of the file
        allowed_extensions: List of allowed extensions (e.g., ['.csv', '.pdf'])
        
    Returns:
        True if valid extension
    """
    ext = os.path.splitext(filename.lower())[1]
    return ext in allowed_extensions
