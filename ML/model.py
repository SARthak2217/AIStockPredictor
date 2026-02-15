import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class StockPredictor:
    def __init__(self):
        self.model = LinearRegression()

    def train_and_predict(self, historical_prices):
        """
        Trains a simple linear regression model on the provided historical prices
        and predicts the next price.
        
        Args:
            historical_prices (list): List of float prices (sorted oldest to newest).
            
        Returns:
            dict: { 'predicted_price': float, 'confidence': float, 'trend': str }
        """
        if not historical_prices or len(historical_prices) < 5:
            return None

        # Prepare data
        # X = Days (0, 1, 2...), y = Prices
        X = np.array(range(len(historical_prices))).reshape(-1, 1)
        y = np.array(historical_prices)

        # Train model
        self.model.fit(X, y)

        # Predict next day (index = length)
        next_day_index = np.array([[len(historical_prices)]])
        predicted_price = self.model.predict(next_day_index)[0]

        # Calculate basic trends
        start_price = historical_prices[0]
        end_price = historical_prices[-1]
        
        # Simple confidence metric (R^2 score)
        score = self.model.score(X, y)
        # Normalize score to be somewhat realistic (0.5 - 0.99)
        confidence = max(0.5, min(0.99, score))

        # Determine trend
        trend = "UP" if predicted_price > end_price else "DOWN"

        logger.info(f"Model trained. Score: {score:.4f}, Prediction: {predicted_price:.2f}")

        return {
            "predicted_price": round(predicted_price, 2),
            "confidence": round(confidence * 100, 1),
            "trend": trend
        }
