"""CSV parsing and validation utilities."""
import io
import pandas as pd
from typing import Tuple, Optional
from app.utils.date_utils import parse_date


def validate_csv(df: pd.DataFrame) -> Tuple[bool, Optional[str]]:
    """
    Validate CSV DataFrame has required columns.
    Returns (is_valid, error_message)
    """
    if df.empty:
        return False, "CSV file is empty"
    
    # Check for date column (case-insensitive)
    date_cols = [col for col in df.columns if col.lower() in ['date', 'dates', 'time', 'timestamp']]
    if not date_cols:
        return False, "CSV must contain a 'date' column"
    
    # Check for cases column (case-insensitive)
    case_cols = [col for col in df.columns if col.lower() in ['cases', 'case', 'count', 'counts', 'value', 'values']]
    if not case_cols:
        return False, "CSV must contain a 'cases' column"
    
    return True, None


def parse_csv(file_content: bytes) -> Tuple[Optional[pd.DataFrame], Optional[str]]:
    """
    Parse CSV file content into DataFrame.
    Returns (dataframe, error_message)
    """
    try:
        # Try reading CSV
        df = pd.read_csv(
            io.BytesIO(file_content),
            encoding='utf-8',
            on_bad_lines='skip'
        )
        
        # Remove empty rows
        df = df.dropna(how='all')
        
        if df.empty:
            return None, "CSV file contains no valid data"
        
        # Validate columns
        is_valid, error = validate_csv(df)
        if not is_valid:
            return None, error
        
        # Find date and cases columns
        date_col = [col for col in df.columns if col.lower() in ['date', 'dates', 'time', 'timestamp']][0]
        case_col = [col for col in df.columns if col.lower() in ['cases', 'case', 'count', 'counts', 'value', 'values']][0]
        
        # Rename columns for consistency
        df = df.rename(columns={date_col: 'date', case_col: 'cases'})
        
        # Convert date column to datetime
        df['date'] = df['date'].astype(str).apply(lambda x: parse_date(x))
        
        # Remove rows where date parsing failed
        df = df.dropna(subset=['date'])
        
        if df.empty:
            return None, "No valid dates found in CSV file"
        
        # Convert cases to numeric, handling errors
        df['cases'] = pd.to_numeric(df['cases'], errors='coerce')
        df = df.dropna(subset=['cases'])
        
        if df.empty:
            return None, "No valid case counts found in CSV file"
        
        # Sort by date
        df = df.sort_values('date').reset_index(drop=True)
        
        # Ensure cases are non-negative integers
        df['cases'] = df['cases'].astype(int)
        df = df[df['cases'] >= 0]
        
        return df, None
        
    except Exception as e:
        return None, f"Error parsing CSV: {str(e)}"

