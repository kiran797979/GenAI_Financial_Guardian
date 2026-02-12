"""
File Parser Service.
Handles parsing of CSV and PDF bank statements.
Supports various formats including Indian bank statements (HDFC, ICICI, SBI, Axis, etc.)
"""

import pandas as pd
import pdfplumber
import io
import re
from typing import Optional, List, Dict, Any, Tuple
from datetime import datetime
import logging

from app.utils.helpers import parse_date, clean_amount, clean_description

logger = logging.getLogger(__name__)


class FileParser:
    """Parser for bank statement files (CSV and PDF)."""
    
    # Common column name variations (including Indian bank formats)
    DATE_COLUMNS = [
        'date', 'transaction_date', 'txn_date', 'value_date', 'posting_date', 
        'trans_date', 'txn date', 'value date', 'trans date', 'post date',
        'transaction date', 'dated', 'dt'
    ]
    DESC_COLUMNS = [
        'description', 'narration', 'particulars', 'details', 'transaction_description', 
        'remarks', 'transaction details', 'transaction particulars', 'txn description',
        'reference', 'ref no', 'cheque no', 'chq no', 'transaction'
    ]
    AMOUNT_COLUMNS = ['amount', 'transaction_amount', 'txn_amount', 'value', 'txn amount']
    DEBIT_COLUMNS = [
        'debit', 'withdrawal', 'dr', 'debit_amount', 'withdrawals', 'debit amount',
        'withdraw', 'dr amount', 'withdrawal amount', 'debit(dr)', 'dr.'
    ]
    CREDIT_COLUMNS = [
        'credit', 'deposit', 'cr', 'credit_amount', 'deposits', 'credit amount',
        'cr amount', 'deposit amount', 'credit(cr)', 'cr.'
    ]
    BALANCE_COLUMNS = [
        'balance', 'closing_balance', 'running_balance', 'closing balance',
        'available balance', 'bal', 'closing bal'
    ]
    
    # Header/footer patterns to ignore
    IGNORE_PATTERNS = [
        r'page\s*\d+', r'statement\s*of\s*account', r'account\s*statement',
        r'opening\s*balance', r'closing\s*balance', r'total\s*:?', 
        r'grand\s*total', r'brought\s*forward', r'carried\s*forward',
        r'customer\s*id', r'account\s*number', r'branch\s*:', r'ifsc\s*:',
        r'statement\s*period', r'from\s*:\s*to\s*:', r'^\s*$',
        r'this\s*is\s*a\s*computer', r'generated\s*statement',
        r'e-statement', r'registered\s*office', r'cin\s*:', r'gstin'
    ]
    
    def __init__(self):
        """Initialize the file parser."""
        self._compiled_ignore = [re.compile(p, re.IGNORECASE) for p in self.IGNORE_PATTERNS]
    
    async def parse_file(self, file_content: bytes, filename: str) -> pd.DataFrame:
        """
        Parse uploaded file and return structured DataFrame.
        
        Args:
            file_content: Raw file bytes
            filename: Original filename
            
        Returns:
            DataFrame with columns: date, description, amount, transaction_type
        """
        ext = filename.lower().split('.')[-1]
        
        if ext == 'csv':
            return await self._parse_csv(file_content)
        elif ext == 'pdf':
            return await self._parse_pdf(file_content)
        else:
            raise ValueError(f"Unsupported file format: {ext}")
    
    async def _parse_csv(self, file_content: bytes) -> pd.DataFrame:
        """
        Parse CSV bank statement.
        
        Args:
            file_content: CSV file bytes
            
        Returns:
            Structured DataFrame
        """
        try:
            # Try different encodings
            for encoding in ['utf-8', 'latin-1', 'cp1252']:
                try:
                    df = pd.read_csv(io.BytesIO(file_content), encoding=encoding)
                    break
                except UnicodeDecodeError:
                    continue
            else:
                raise ValueError("Could not decode CSV file")
            
            # Clean column names
            df.columns = [col.lower().strip().replace(' ', '_') for col in df.columns]
            
            # Identify columns
            date_col = self._find_column(df.columns, self.DATE_COLUMNS)
            desc_col = self._find_column(df.columns, self.DESC_COLUMNS)
            amount_col = self._find_column(df.columns, self.AMOUNT_COLUMNS)
            debit_col = self._find_column(df.columns, self.DEBIT_COLUMNS)
            credit_col = self._find_column(df.columns, self.CREDIT_COLUMNS)
            
            if date_col is None:
                raise ValueError("Could not identify date column in CSV")
            
            # Build structured DataFrame
            result = pd.DataFrame()
            
            # Parse dates
            result['date'] = df[date_col].apply(lambda x: self._format_date(x))
            
            # Parse description
            if desc_col:
                result['description'] = df[desc_col].apply(clean_description)
            else:
                result['description'] = "Unknown"
            
            # Parse amounts and transaction type
            if amount_col:
                # Single amount column - need to determine type from other indicators
                result['amount'] = df[amount_col].apply(clean_amount).abs()
                # Try to infer transaction type
                if 'type' in df.columns:
                    result['transaction_type'] = df['type'].apply(
                        lambda x: 'credit' if str(x).lower() in ['credit', 'cr', 'deposit'] else 'debit'
                    )
                else:
                    # Assume all positive amounts, will need context to determine type
                    amounts = df[amount_col].apply(clean_amount)
                    result['transaction_type'] = amounts.apply(lambda x: 'credit' if x > 0 else 'debit')
                    result['amount'] = amounts.abs()
            elif debit_col and credit_col:
                # Separate debit/credit columns
                debits = df[debit_col].apply(lambda x: clean_amount(x) if pd.notna(x) and str(x).strip() else 0)
                credits = df[credit_col].apply(lambda x: clean_amount(x) if pd.notna(x) and str(x).strip() else 0)
                
                result['amount'] = debits + credits
                result['transaction_type'] = debits.apply(lambda x: 'debit' if x > 0 else 'credit')
            else:
                raise ValueError("Could not identify amount columns in CSV")
            
            # Filter out rows with zero or invalid amounts
            result = result[result['amount'] > 0].reset_index(drop=True)
            
            logger.info(f"Parsed {len(result)} transactions from CSV")
            return result
            
        except Exception as e:
            logger.error(f"Error parsing CSV: {str(e)}")
            raise ValueError(f"Failed to parse CSV file: {str(e)}")
    
    async def _parse_pdf(self, file_content: bytes) -> pd.DataFrame:
        """
        Parse PDF bank statement with improved extraction.
        
        Supports:
        - Table-based extraction (pdfplumber)
        - Text-based extraction with regex
        - Indian bank statement formats (HDFC, ICICI, SBI, Axis, etc.)
        - Dynamic column detection
        
        Args:
            file_content: PDF file bytes
            
        Returns:
            Structured DataFrame
        """
        print("=" * 50)
        print("📄 PARSING PDF BANK STATEMENT...")
        print("=" * 50)
        
        try:
            all_transactions = []
            
            with pdfplumber.open(io.BytesIO(file_content)) as pdf:
                total_pages = len(pdf.pages)
                print(f"📑 Total pages: {total_pages}")
                
                for page_num, page in enumerate(pdf.pages, 1):
                    page_transactions = []
                    
                    # Strategy 1: Try table extraction first
                    tables = page.extract_tables()
                    if tables:
                        print(f"   Page {page_num}: Found {len(tables)} table(s)")
                        for table_idx, table in enumerate(tables):
                            txns = self._process_pdf_table_improved(table)
                            if txns:
                                print(f"      Table {table_idx + 1}: {len(txns)} transactions")
                                page_transactions.extend(txns)
                    
                    # Strategy 2: Try structured text extraction if no tables or few results
                    if len(page_transactions) < 3:
                        text = page.extract_text()
                        if text:
                            text_txns = self._extract_transactions_from_text_improved(text)
                            if text_txns:
                                print(f"   Page {page_num}: Text extraction found {len(text_txns)} transactions")
                                # Only use text extraction if it found more than table extraction
                                if len(text_txns) > len(page_transactions):
                                    page_transactions = text_txns
                    
                    all_transactions.extend(page_transactions)
            
            # Remove duplicates based on date + description + amount
            unique_transactions = self._deduplicate_transactions(all_transactions)
            
            print("=" * 50)
            print(f"✅ Transactions found: {len(unique_transactions)}")
            print("=" * 50)
            
            if not unique_transactions:
                raise ValueError("No transactions found in PDF. Please check the file format.")
            
            df = pd.DataFrame(unique_transactions)
            logger.info(f"Parsed {len(df)} transactions from PDF")
            return df
            
        except Exception as e:
            logger.error(f"Error parsing PDF: {str(e)}")
            raise ValueError(f"Failed to parse PDF file: {str(e)}")
    
    def _process_pdf_table_improved(self, table: List[List]) -> List[Dict[str, Any]]:
        """
        Process a table extracted from PDF with improved column detection.
        
        Args:
            table: 2D list representing table rows
            
        Returns:
            List of transaction dictionaries
        """
        transactions = []
        
        if not table or len(table) < 2:
            return transactions
        
        # Find header row (might not be first row)
        header_row_idx, headers = self._find_header_row(table)
        if header_row_idx == -1:
            # No clear header, try positional parsing
            return self._parse_table_positional(table)
        
        # Clean headers
        headers = [str(h).lower().strip().replace('\n', ' ') if h else '' for h in headers]
        
        # Find column indices dynamically
        col_mapping = self._detect_columns(headers)
        
        if not col_mapping.get('date_idx'):
            # Try positional parsing if no date column found
            return self._parse_table_positional(table)
        
        # Process data rows
        for row_idx in range(header_row_idx + 1, len(table)):
            row = table[row_idx]
            if not row or len(row) < 2:
                continue
            
            # Skip header/footer rows
            if self._is_ignorable_row(row):
                continue
            
            txn = self._extract_transaction_from_row(row, col_mapping)
            if txn:
                transactions.append(txn)
        
        return transactions
    
    def _find_header_row(self, table: List[List]) -> Tuple[int, List]:
        """Find the header row in a table."""
        for idx, row in enumerate(table[:5]):  # Check first 5 rows
            if not row:
                continue
            row_text = ' '.join(str(cell).lower() if cell else '' for cell in row)
            
            # Look for header keywords
            header_keywords = ['date', 'description', 'narration', 'particulars', 
                             'debit', 'credit', 'amount', 'withdrawal', 'deposit']
            matches = sum(1 for kw in header_keywords if kw in row_text)
            
            if matches >= 2:  # At least 2 header keywords found
                return idx, row
        
        return -1, []
    
    def _detect_columns(self, headers: List[str]) -> Dict[str, Optional[int]]:
        """Dynamically detect column indices from headers."""
        mapping = {
            'date_idx': None,
            'desc_idx': None,
            'debit_idx': None,
            'credit_idx': None,
            'amount_idx': None,
            'balance_idx': None
        }
        
        for idx, header in enumerate(headers):
            header_clean = header.lower().strip()
            
            # Date column
            if any(d in header_clean for d in self.DATE_COLUMNS):
                if mapping['date_idx'] is None:
                    mapping['date_idx'] = idx
            
            # Description column
            elif any(d in header_clean for d in self.DESC_COLUMNS):
                if mapping['desc_idx'] is None:
                    mapping['desc_idx'] = idx
            
            # Debit column
            elif any(d in header_clean for d in self.DEBIT_COLUMNS):
                mapping['debit_idx'] = idx
            
            # Credit column
            elif any(c in header_clean for c in self.CREDIT_COLUMNS):
                mapping['credit_idx'] = idx
            
            # Amount column
            elif any(a in header_clean for a in self.AMOUNT_COLUMNS):
                mapping['amount_idx'] = idx
            
            # Balance column
            elif any(b in header_clean for b in self.BALANCE_COLUMNS):
                mapping['balance_idx'] = idx
        
        return mapping
    
    def _extract_transaction_from_row(self, row: List, col_mapping: Dict, debug: bool = False) -> Optional[Dict[str, Any]]:
        """Extract transaction data from a table row with validation."""
        try:
            # Get date
            date_idx = col_mapping.get('date_idx')
            if date_idx is None or date_idx >= len(row):
                return None
            
            date_val = row[date_idx]
            if not date_val or not self._is_valid_date(str(date_val)):
                return None
            
            # Get description
            desc_idx = col_mapping.get('desc_idx')
            description = "Transaction"
            if desc_idx is not None and desc_idx < len(row) and row[desc_idx]:
                description = clean_description(str(row[desc_idx]))
            
            # Get amount and type
            amount = 0.0
            trans_type = 'debit'
            
            debit_idx = col_mapping.get('debit_idx')
            credit_idx = col_mapping.get('credit_idx')
            amount_idx = col_mapping.get('amount_idx')
            
            # Try debit column first
            if debit_idx is not None and debit_idx < len(row):
                debit_val = self._safe_clean_amount(row[debit_idx], debug=debug)
                if debit_val > 0:
                    amount = debit_val
                    trans_type = 'debit'
            
            # Try credit column
            if credit_idx is not None and credit_idx < len(row):
                credit_val = self._safe_clean_amount(row[credit_idx], debug=debug)
                if credit_val > 0:
                    amount = credit_val
                    trans_type = 'credit'
            
            # Fallback to single amount column
            if amount == 0 and amount_idx is not None and amount_idx < len(row):
                amount_val = self._safe_clean_amount(row[amount_idx], debug=debug)
                if amount_val != 0:
                    amount = abs(amount_val)
                    trans_type = 'credit' if amount_val > 0 else 'debit'
            
            # Final validation: amount must be positive and realistic
            if amount > 0 and amount <= 10000000:  # Max 1 crore
                if debug:
                    print(f"  ✓ Transaction: {date_val} | {description[:30]} | ₹{amount:.2f} ({trans_type})")
                return {
                    'date': self._format_date(date_val),
                    'description': description,
                    'amount': amount,
                    'transaction_type': trans_type
                }
            
        except Exception as e:
            logger.debug(f"Error extracting transaction: {e}")
        
        return None
    
    def _parse_table_positional(self, table: List[List]) -> List[Dict[str, Any]]:
        """
        Parse table by position when headers are not found.
        Assumes common bank statement format: Date | Description | Debit | Credit | Balance
        """
        transactions = []
        
        for row in table:
            if not row or len(row) < 3:
                continue
            
            if self._is_ignorable_row(row):
                continue
            
            # Try to find date in first few columns
            date_val = None
            date_col = -1
            for i in range(min(3, len(row))):
                if row[i] and self._is_valid_date(str(row[i])):
                    date_val = row[i]
                    date_col = i
                    break
            
            if not date_val:
                continue
            
            # Try to find amounts (usually last columns)
            amounts = []
            for i in range(len(row) - 1, max(date_col, 0), -1):
                if row[i]:
                    amt = self._safe_clean_amount(row[i])
                    if amt > 0:
                        amounts.append((i, amt))
                if len(amounts) >= 3:
                    break
            
            if not amounts:
                continue
            
            # Description is usually between date and amounts
            desc_start = date_col + 1
            desc_end = amounts[-1][0] if amounts else len(row)
            description_parts = [str(row[i]) for i in range(desc_start, desc_end) 
                               if row[i] and not self._safe_clean_amount(row[i])]
            description = clean_description(' '.join(description_parts)) or "Transaction"
            
            # Determine debit/credit from amount position or value
            amount = amounts[0][1]
            trans_type = 'debit'  # Default
            
            # If we have multiple amounts, first non-balance is usually the transaction
            if len(amounts) >= 2:
                # Last column is usually balance, second-to-last is the transaction
                amount = amounts[1][1] if len(amounts) > 1 else amounts[0][1]
            
            transactions.append({
                'date': self._format_date(date_val),
                'description': description,
                'amount': amount,
                'transaction_type': trans_type
            })
        
        return transactions
    
    def _extract_transactions_from_text_improved(self, text: str) -> List[Dict[str, Any]]:
        """
        Extract transactions from raw PDF text using improved regex patterns.
        Supports Indian bank statement formats.
        
        Args:
            text: Raw text from PDF page
            
        Returns:
            List of transaction dictionaries
        """
        transactions = []
        
        # Split into lines for better processing
        lines = text.split('\n')
        
        # Enhanced patterns for various bank formats
        patterns = [
            # Pattern 1: DD/MM/YYYY or DD-MM-YYYY followed by description and amounts
            r'(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})\s+(.+?)\s+([\d,]+\.?\d*)\s*(DR|CR|Dr|Cr|dr|cr)?\s*([\d,]+\.?\d*)?',
            
            # Pattern 2: DD MMM YYYY format (e.g., "15 Jan 2024")
            r'(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{2,4})\s+(.+?)\s+([\d,]+\.?\d*)',
            
            # Pattern 3: YYYY-MM-DD format
            r'(\d{4}[/-]\d{1,2}[/-]\d{1,2})\s+(.+?)\s+([\d,]+\.?\d*)',
            
            # Pattern 4: Indian format with reference numbers
            r'(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})\s+(\w+/\w+/\w+.*?)\s+([\d,]+\.?\d*)\s*([\d,]+\.?\d*)?',
            
            # Pattern 5: UPI/NEFT/IMPS transactions
            r'(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})\s+((?:UPI|NEFT|IMPS|RTGS|ATM|POS)[^\d]+)\s*([\d,]+\.?\d*)',
        ]
        
        seen = set()  # Track seen transactions to avoid duplicates
        
        for line in lines:
            line = line.strip()
            
            # Skip header/footer lines
            if self._is_ignorable_line(line):
                continue
            
            for pattern in patterns:
                matches = re.findall(pattern, line, re.IGNORECASE)
                
                for match in matches:
                    try:
                        date_str = match[0].strip()
                        if not self._is_valid_date(date_str):
                            continue
                        
                        description = match[1].strip() if len(match) > 1 else "Transaction"
                        
                        # Clean description
                        description = clean_description(description)
                        if len(description) < 3:
                            continue
                        
                        # Parse amount
                        amount_str = match[2] if len(match) > 2 else "0"
                        amount = self._safe_clean_amount(amount_str)
                        
                        if amount <= 0:
                            continue
                        
                        # Determine transaction type
                        trans_type = 'debit'
                        if len(match) > 3 and match[3]:
                            indicator = str(match[3]).upper().strip()
                            if indicator in ['CR', 'C']:
                                trans_type = 'credit'
                        
                        # Check for credit keywords in description
                        credit_keywords = ['salary', 'credit', 'deposit', 'received', 'refund', 'cashback']
                        if any(kw in description.lower() for kw in credit_keywords):
                            trans_type = 'credit'
                        
                        # Create unique key
                        txn_key = f"{date_str}_{amount}_{description[:20]}"
                        if txn_key in seen:
                            continue
                        seen.add(txn_key)
                        
                        transactions.append({
                            'date': self._format_date(date_str),
                            'description': description,
                            'amount': amount,
                            'transaction_type': trans_type
                        })
                        
                    except Exception as e:
                        logger.debug(f"Error parsing line: {e}")
                        continue
        
        return transactions
    
    def _is_ignorable_row(self, row: List) -> bool:
        """Check if a table row should be ignored (header/footer)."""
        row_text = ' '.join(str(cell) if cell else '' for cell in row).lower()
        return any(p.search(row_text) for p in self._compiled_ignore)
    
    def _is_ignorable_line(self, line: str) -> bool:
        """Check if a text line should be ignored."""
        if not line or len(line.strip()) < 5:
            return True
        line_lower = line.lower()
        return any(p.search(line_lower) for p in self._compiled_ignore)
    
    def _safe_clean_amount(self, value: Any, debug: bool = False) -> float:
        """
        Safely clean and validate amount for PDF parsing.
        
        Args:
            value: Raw value from PDF
            debug: Print debug output
            
        Returns:
            Valid float amount, or 0 if invalid/too large
        """
        try:
            if value is None:
                return 0.0
            
            raw_str = str(value).strip()
            if not raw_str:
                return 0.0
            
            # Remove all non-numeric chars except decimal point and minus
            # First, normalize the string
            cleaned = raw_str
            
            # Remove currency symbols and hidden chars
            cleaned = re.sub(r'[₹$€£\s\u00a0\xa0]', '', cleaned)
            
            # Remove commas
            cleaned = cleaned.replace(',', '')
            
            # Remove CR/DR indicators
            cleaned = re.sub(r'(CR|DR|Cr|Dr|cr|dr)\.?', '', cleaned).strip()
            
            # Check for unrealistic long digit sequences (likely concatenated values)
            if len(re.sub(r'[^\d]', '', cleaned)) > 10:
                if debug:
                    print(f"  ⚠️ Skipping long digit sequence: {raw_str[:30]}")
                return 0.0
            
            # Extract monetary value pattern
            match = re.search(r'^-?([\d]{1,10}(?:\.\d{0,2})?)$', cleaned)
            if not match:
                # Try to extract first valid number
                match = re.search(r'([\d]{1,8}(?:\.\d{0,2})?)', cleaned)
                if not match:
                    return 0.0
            
            amount = float(match.group(1) if match.lastindex else match.group(0))
            
            # Validate realistic range: ₹0 to ₹10,00,000 (10 lakh / 1M)
            MAX_REALISTIC_AMOUNT = 10000000.0  # 1 crore
            if amount > MAX_REALISTIC_AMOUNT:
                if debug:
                    print(f"  ⚠️ Amount too large, discarding: {amount} from '{raw_str[:30]}'")
                return 0.0
            
            if debug and amount > 0:
                print(f"  ✓ Parsed amount: {amount} from '{raw_str[:20]}'")
            
            return amount
            
        except Exception as e:
            if debug:
                print(f"  ⚠️ Amount parse error: {e}")
            return 0.0
    
    def _deduplicate_transactions(self, transactions: List[Dict]) -> List[Dict]:
        """Remove duplicate transactions."""
        seen = set()
        unique = []
        
        for txn in transactions:
            key = f"{txn['date']}_{txn['amount']}_{txn['description'][:30]}"
            if key not in seen:
                seen.add(key)
                unique.append(txn)
        
        return unique
    
    def _find_column(self, columns: List[str], possible_names: List[str]) -> Optional[str]:
        """Find matching column name from possible names."""
        for col in columns:
            for name in possible_names:
                if name in col or col in name:
                    return col
        return None
    
    def _find_column_idx(self, headers: List[str], possible_names: List[str]) -> Optional[int]:
        """Find column index from possible names."""
        for idx, header in enumerate(headers):
            for name in possible_names:
                if name in header or header in name:
                    return idx
        return None
    
    def _is_valid_date(self, date_str: str) -> bool:
        """Check if string looks like a valid date."""
        if not date_str:
            return False
        return bool(re.search(r'\d{1,4}[/-]\d{1,2}[/-]\d{1,4}|\d{1,2}\s+\w{3}\s+\d{4}', str(date_str)))
    
    def _format_date(self, date_val: Any) -> str:
        """Format date value to standard string format."""
        if pd.isna(date_val):
            return datetime.now().strftime('%Y-%m-%d')
        
        parsed = parse_date(str(date_val))
        if parsed:
            return parsed.strftime('%Y-%m-%d')
        
        return str(date_val)
