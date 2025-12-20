# Paystack Integration Setup for SNOZ Art Shop

## 🚀 Quick Setup Guide

### 1. Get Your Paystack Keys
1. Sign up at [paystack.com](https://paystack.com)
2. Go to Settings > API Keys
3. Copy your **Public Key** and **Secret Key**

### 2. Update Configuration

Replace the test key in `/js/paystack-integration.js`:

```javascript
// Line 82: Replace with your actual public key
this.paystack = new PaystackPayment('pk_live_your_actual_public_key_here');
```

**Test Mode Keys:**
- Public: `pk_test_...` (safe for frontend)
- Secret: `sk_test_...` (backend only)

**Live Mode Keys:**
- Public: `pk_live_...` (safe for frontend) 
- Secret: `sk_live_...` (backend only)

### 3. Supported Features

✅ **Implemented:**
- Secure payment processing
- Customer data collection
- Order management
- Payment verification
- Success/failure handling
- Multi-currency support
- Mobile-responsive checkout

✅ **Payment Methods Supported:**
- Credit/Debit Cards (Visa, Mastercard, Verve)
- Bank Transfer
- USSD
- QR Codes
- Mobile Money (Ghana, Uganda, etc.)
- Apple Pay / Google Pay

### 4. Currency Configuration

Current: USD (line 108 in paystack-integration.js)
```javascript
currency: 'USD', // Change to NGN, GHS, ZAR, KES, etc.
```

**Supported Currencies:**
- NGN (Nigerian Naira)
- GHS (Ghanaian Cedi) 
- ZAR (South African Rand)
- KES (Kenyan Shilling)
- USD (US Dollar)

### 5. Webhook Setup (Optional but Recommended)

Add webhook URL in Paystack Dashboard:
```
https://yourdomain.com/api/paystack/webhook
```

Events to listen for:
- `charge.success`
- `transfer.success` 
- `subscription.create`

### 6. Server-Side Integration

Create these endpoints on your backend:

```
POST /api/orders          - Store order details
GET  /api/verify-payment  - Verify payment status
POST /api/paystack/webhook - Handle Paystack events
```

### 7. Security Best Practices

🔒 **Important Security Notes:**
- Never expose secret keys in frontend code
- Always verify payments on your server
- Use HTTPS in production
- Validate all payment data server-side
- Store sensitive data securely

### 8. Testing

**Test Cards:**
```
Successful: 4084084084084081
Declined:   4084084084084081 (with CVV 408)
```

**Test Bank Account:**
```
Account: 0123456789
Bank: Guaranty Trust Bank
```

### 9. Go Live Checklist

- [ ] Replace test keys with live keys
- [ ] Set up webhook endpoints  
- [ ] Test all payment flows
- [ ] Update currency if needed
- [ ] Enable production mode
- [ ] Test with real payment methods

### 10. Support

- [Paystack Docs](https://paystack.com/docs)
- [API Reference](https://paystack.com/docs/api)
- Support: help@paystack.com

---

## 🎨 SNOZ Art Shop - Payment Flow

1. **Customer adds art to cart**
2. **Clicks "Proceed to Checkout"**
3. **Fills customer information form**
4. **Payment processed via Paystack**
5. **Success confirmation displayed**
6. **Order details saved**
7. **Customer receives confirmation**

The integration is now ready for testing with the provided test credentials!