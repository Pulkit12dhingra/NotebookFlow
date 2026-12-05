"""Base model class."""

from ..config import Config


class BaseModel:
    """Base class for all models."""
    
    def __init__(self, name="BaseModel"):
        self.name = name
        self.config = Config()
        self.is_trained = False
    
    def fit(self, X, y):
        """Train the model."""
        raise NotImplementedError("Subclasses must implement fit()")
    
    def predict(self, X):
        """Make predictions."""
        raise NotImplementedError("Subclasses must implement predict()")
