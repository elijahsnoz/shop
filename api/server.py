#!/usr/bin/env python3
"""
SNOZ Art Shop - Paystack Backend API Example
Simple Flask API for handling Paystack payments and orders
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import hashlib
import hmac
import json
import os
import sqlite3
from datetime import datetime
import requests

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend integration

# Paystack configuration
PAYSTACK_SECRET_KEY = os.getenv('PAYSTACK_SECRET_KEY', 'sk_test_your_secret_key_here')
PAYSTACK_WEBHOOK_SECRET = os.getenv('PAYSTACK_WEBHOOK_SECRET', 'your_webhook_secret_here')

# Database setup
def init_db():
    """Initialize SQLite database for orders"""
    conn = sqlite3.connect('snoz_art_shop.db')
    cursor = conn.cursor()
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            reference TEXT UNIQUE NOT NULL,
            customer_name TEXT NOT NULL,
            customer_email TEXT NOT NULL,
            customer_phone TEXT,
            shipping_address TEXT NOT NULL,
            amount REAL NOT NULL,
            currency TEXT NOT NULL,
            status TEXT DEFAULT 'pending',
            payment_status TEXT DEFAULT 'pending',
            items_json TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            reference TEXT NOT NULL,
            transaction_id TEXT,
            amount REAL NOT NULL,
            currency TEXT NOT NULL,
            status TEXT NOT NULL,
            gateway_response TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    conn.commit()
    conn.close()

def verify_paystack_signature(payload, signature):
    """Verify webhook signature from Paystack"""
    computed_signature = hmac.new(
        PAYSTACK_WEBHOOK_SECRET.encode('utf-8'),
        payload,
        hashlib.sha512
    ).hexdigest()
    return hmac.compare_digest(signature, computed_signature)

@app.route('/api/orders', methods=['POST'])
def create_order():
    """Store order details after successful payment"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['paymentReference', 'customer', 'items', 'amount', 'currency']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing field: {field}'}), 400
        
        # Store order in database
        conn = sqlite3.connect('snoz_art_shop.db')
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO orders (
                reference, customer_name, customer_email, customer_phone,
                shipping_address, amount, currency, items_json
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            data['paymentReference'],
            data['customer']['name'],
            data['customer']['email'],
            data['customer'].get('phone', ''),
            data['customer']['address'],
            data['amount'],
            data['currency'],
            json.dumps(data['items'])
        ))
        
        conn.commit()
        order_id = cursor.lastrowid
        conn.close()
        
        return jsonify({
            'success': True,
            'order_id': order_id,
            'message': 'Order created successfully'
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/verify-payment/<reference>', methods=['GET'])
def verify_payment(reference):
    """Verify payment with Paystack"""
    try:
        # Call Paystack verification endpoint
        headers = {
            'Authorization': f'Bearer {PAYSTACK_SECRET_KEY}',
            'Content-Type': 'application/json'
        }
        
        response = requests.get(
            f'https://api.paystack.co/transaction/verify/{reference}',
            headers=headers
        )
        
        if response.status_code == 200:
            data = response.json()
            
            if data['status'] and data['data']['status'] == 'success':
                # Update order status
                conn = sqlite3.connect('snoz_art_shop.db')
                cursor = conn.cursor()
                
                cursor.execute('''
                    UPDATE orders SET 
                        payment_status = 'completed',
                        status = 'confirmed',
                        updated_at = CURRENT_TIMESTAMP
                    WHERE reference = ?
                ''', (reference,))
                
                # Store payment details
                cursor.execute('''
                    INSERT INTO payments (
                        reference, transaction_id, amount, currency, 
                        status, gateway_response
                    ) VALUES (?, ?, ?, ?, ?, ?)
                ''', (
                    reference,
                    data['data']['id'],
                    data['data']['amount'] / 100,  # Convert from kobo
                    data['data']['currency'],
                    'success',
                    json.dumps(data['data'])
                ))
                
                conn.commit()
                conn.close()
                
                return jsonify({
                    'success': True,
                    'verified': True,
                    'amount': data['data']['amount'] / 100,
                    'currency': data['data']['currency'],
                    'customer': data['data']['customer']
                })
            else:
                return jsonify({
                    'success': True,
                    'verified': False,
                    'message': 'Payment not successful'
                })
        else:
            return jsonify({'error': 'Payment verification failed'}), 400
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/paystack/webhook', methods=['POST'])
def paystack_webhook():
    """Handle Paystack webhook events"""
    try:
        # Verify webhook signature
        signature = request.headers.get('X-Paystack-Signature')
        if not signature:
            return jsonify({'error': 'No signature provided'}), 400
        
        payload = request.get_data()
        if not verify_paystack_signature(payload, signature):
            return jsonify({'error': 'Invalid signature'}), 400
        
        # Process webhook event
        event = request.get_json()
        event_type = event['event']
        
        if event_type == 'charge.success':
            # Payment successful
            data = event['data']
            reference = data['reference']
            
            # Update order status
            conn = sqlite3.connect('snoz_art_shop.db')
            cursor = conn.cursor()
            
            cursor.execute('''
                UPDATE orders SET 
                    payment_status = 'completed',
                    status = 'processing',
                    updated_at = CURRENT_TIMESTAMP
                WHERE reference = ?
            ''', (reference,))
            
            conn.commit()
            conn.close()
            
            # Here you could send confirmation email, update inventory, etc.
            print(f"Payment completed for order: {reference}")
            
        elif event_type == 'transfer.success':
            # Handle successful transfers (if using payouts)
            print(f"Transfer successful: {event['data']['reference']}")
            
        return jsonify({'status': 'success'}), 200
        
    except Exception as e:
        print(f"Webhook error: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/orders', methods=['GET'])
def get_orders():
    """Get all orders (admin endpoint)"""
    try:
        conn = sqlite3.connect('snoz_art_shop.db')
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT * FROM orders ORDER BY created_at DESC
        ''')
        
        orders = []
        for row in cursor.fetchall():
            orders.append({
                'id': row[0],
                'reference': row[1],
                'customer_name': row[2],
                'customer_email': row[3],
                'customer_phone': row[4],
                'shipping_address': row[5],
                'amount': row[6],
                'currency': row[7],
                'status': row[8],
                'payment_status': row[9],
                'items': json.loads(row[10]),
                'created_at': row[11],
                'updated_at': row[12]
            })
        
        conn.close()
        return jsonify({'orders': orders}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/orders/<reference>', methods=['GET'])
def get_order(reference):
    """Get specific order by reference"""
    try:
        conn = sqlite3.connect('snoz_art_shop.db')
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT * FROM orders WHERE reference = ?
        ''', (reference,))
        
        row = cursor.fetchone()
        if not row:
            return jsonify({'error': 'Order not found'}), 404
        
        order = {
            'id': row[0],
            'reference': row[1],
            'customer_name': row[2],
            'customer_email': row[3],
            'customer_phone': row[4],
            'shipping_address': row[5],
            'amount': row[6],
            'currency': row[7],
            'status': row[8],
            'payment_status': row[9],
            'items': json.loads(row[10]),
            'created_at': row[11],
            'updated_at': row[12]
        }
        
        conn.close()
        return jsonify({'order': order}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'SNOZ Art Shop API',
        'timestamp': datetime.now().isoformat()
    }), 200

if __name__ == '__main__':
    # Initialize database
    init_db()
    
    print("🎨 SNOZ Art Shop API Server Starting...")
    print("📡 Endpoints available:")
    print("   POST /api/orders - Create order")
    print("   GET  /api/orders - List all orders")
    print("   GET  /api/orders/<reference> - Get specific order")
    print("   GET  /api/verify-payment/<reference> - Verify payment")
    print("   POST /api/paystack/webhook - Webhook handler")
    print("   GET  /api/health - Health check")
    print("\n💳 Remember to set your environment variables:")
    print("   export PAYSTACK_SECRET_KEY=sk_test_your_secret_key")
    print("   export PAYSTACK_WEBHOOK_SECRET=your_webhook_secret")
    print("\n🚀 Starting server on http://localhost:5000")
    
    app.run(debug=True, host='0.0.0.0', port=5000)