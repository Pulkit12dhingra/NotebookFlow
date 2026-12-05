"""Data processing module."""

from .loader import DataLoader
from ..utils import ensure_dir


class DataProcessor:
    """Process and transform data."""
    
    def __init__(self):
        self.loader = DataLoader()
    
    def clean_data(self, data):
        """Clean data."""
        if isinstance(data, str):
            return data.strip()
        return data
    
    def process_file(self, filepath):
        """Load and process a file."""
        data = self.loader.load_csv(filepath)
        return self.clean_data(data)
