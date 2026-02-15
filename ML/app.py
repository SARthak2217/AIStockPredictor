from flask import Flask, request, jsonify
from flask_cors import CORS
from model import StockPredictor
import logging

app = Flask(__name__)
CORS(app) # Enable CORS for all routes

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

predictor = StockPredictor()

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "service": "ML Prediction Service"}), 200

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        
        if not data or 'prices' not in data:
            return jsonify({"error": "Missing 'prices' in request body"}), 400
        
        prices = data['prices']
        
        if not isinstance(prices, list):
            return jsonify({"error": "'prices' must be a list"}), 400

        # Run Prediction
        result = predictor.train_and_predict(prices)
        
        if not result:
             return jsonify({"error": "Insufficient data for prediction"}), 400

        return jsonify(result), 200

    except Exception as e:
        logger.error(f"Prediction Error: {str(e)}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    # Run on port 5002 to avoid conflict with Node backend (5000) and 5001
    app.run(host='0.0.0.0', port=5002, debug=True)
