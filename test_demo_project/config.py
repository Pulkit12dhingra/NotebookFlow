"""Configuration module."""

DEBUG = True
MAX_CONNECTIONS = 100
TIMEOUT = 30

class Config:
    """Base configuration."""
    
    def __init__(self):
        self.debug = DEBUG
        self.max_connections = MAX_CONNECTIONS
        self.timeout = TIMEOUT
    
    def get_setting(self, key):
        """Get configuration value."""
        return getattr(self, key, None)
