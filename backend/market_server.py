from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime, timedelta
import random

app = Flask(__name__)
# Enable CORS for all routes and origins
CORS(app, resources={r"/*": {"origins": "*"}})

# Sample price ranges for different commodities (in ₹ per kg)
PRICE_RANGES = {
    'Rice': (30, 45),
    'Wheat': (25, 35),
    'Potato': (15, 25),
    'Onion': (20, 35),
    'Tomato': (25, 40)
}

@app.route('/request', methods=['GET'])
def get_market_price():
    try:
        commodity = request.args.get('commodity')
        state = request.args.get('state')
        market = request.args.get('market')

        print(f"Received request - Commodity: {commodity}, State: {state}, Market: {market}")  # Debug log

        if not all([commodity, state, market]):
            return jsonify({
                'success': False,
                'error': 'Missing required parameters',
                'price': None,
                'timestamp': datetime.now().isoformat()
            }), 400

        if commodity not in PRICE_RANGES:
            return jsonify({
                'success': False,
                'error': f'Price data not available for {commodity}',
                'price': None,
                'timestamp': datetime.now().isoformat()
            }), 404

        # Generate a random price within the range for the commodity
        min_price, max_price = PRICE_RANGES[commodity]
        price = round(random.uniform(min_price, max_price), 2)

        response_data = {
            'success': True,
            'error': None,
            'price': price,
            'timestamp': datetime.now().isoformat(),
            'commodity': commodity,
            'state': state,
            'market': market,
            'unit': 'kg'
        }

        return jsonify(response_data)

    except Exception as e:
        print(f"Error processing request: {str(e)}")  # Debug log
        return jsonify({
            'success': False,
            'error': 'Internal server error',
            'price': None,
            'timestamp': datetime.now().isoformat()
        }), 500

@app.route('/test', methods=['GET'])
def test_endpoint():
    return jsonify({
        'status': 'ok',
        'message': 'Server is running'
    })

if __name__ == '__main__':
    print("Starting server on http://127.0.0.1:5000")
    app.run(debug=True, port=5000)
