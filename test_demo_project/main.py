"""Main application entry point."""

from config import Config
from data import DataLoader, DataProcessor
from models import Classifier
from utils import ensure_dir, save_json


def main():
    """Run the main application."""
    config = Config()
    print(f"Debug mode: {config.debug}")
    
    loader = DataLoader(config)
    processor = DataProcessor()
    model = Classifier(name="DemoClassifier")
    
    print("Application initialized!")
    print(f"Model: {model.name}")
    print(f"Timeout: {config.timeout}")
    
    output_dir = ensure_dir("./output")
    
    config_data = {
        "debug": config.debug,
        "max_connections": config.max_connections,
        "timeout": config.timeout,
        "model": model.name
    }
    save_json(config_data, f"{output_dir}/config.json")
    print("Done!")


if __name__ == "__main__":
    main()
