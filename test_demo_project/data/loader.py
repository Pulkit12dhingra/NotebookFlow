"""Data loading module."""

from ..utils import load_json, ensure_dir
from ..config import Config


class DataLoader:
    """Load data from various sources."""
    
    def __init__(self, config=None):
        self.config = config or Config()
    
    def load_csv(self, filepath):
        """Load CSV file."""
        with open(filepath, 'r') as f:
            return f.read()
    
    def load_json_data(self, filepath):
        """Load JSON data."""
        return load_json(filepath)
