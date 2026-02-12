"""Date utility functions for formatting and parsing dates."""
from datetime import datetime
from typing import Optional


def parse_date(date_str: str) -> Optional[datetime]:
    """
    Parse date string in multiple formats to datetime.
    Supports: DD-MM-YYYY, DD/MM/YYYY, YYYY-MM-DD
    """
    formats = [
        "%d-%m-%Y",
        "%d/%m/%Y",
        "%Y-%m-%d",
        "%Y/%m/%d",
    ]
    
    for fmt in formats:
        try:
            return datetime.strptime(date_str.strip(), fmt)
        except ValueError:
            continue
    
    return None


def format_date(date: datetime) -> str:
    """Format datetime to DD-MM-YYYY string."""
    return date.strftime("%d-%m-%Y")


def format_date_str(date_str: str) -> str:
    """Parse and format date string to DD-MM-YYYY."""
    dt = parse_date(date_str)
    if dt:
        return format_date(dt)
    return date_str


