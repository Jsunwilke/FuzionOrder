# Email Setup Instructions

## Firebase Email Extension Setup

To enable automatic email sending for order confirmations and digital download links, follow these steps:

### 1. Install Firebase Extension

1. Go to Firebase Console > Extensions
2. Search for "Trigger Email" 
3. Click "Install" on the "Trigger Email with Firestore" extension
4. Configure with your email provider (SendGrid recommended)

### 2. SendGrid Setup (Recommended)

1. Create a free SendGrid account at https://sendgrid.com
2. Get your API key from Settings > API Keys
3. Configure the extension with:
   - SMTP Connection URI: `smtps://apikey@smtp.sendgrid.net:465`
   - SMTP Password: Your SendGrid API key
   - Default FROM email: `noreply@yourdomain.com`
   - Email documents collection: `mail`

### 3. Email Templates

The app will automatically send emails when:

1. **Order Confirmation** - When an order is placed
   - Includes order details
   - Venmo payment instructions
   - Order ID for reference

2. **Payment Confirmed + Download Link** - When admin marks payment as complete
   - Payment confirmation
   - Download links for digital products (7-day expiration)
   - Only sent if order contains digital downloads

### 4. Testing

1. Place a test order
2. Check the `mail` collection in Firestore
3. Verify email document is created with correct template
4. Check recipient's inbox

### 5. Email Document Structure

```javascript
{
  to: ['customer@email.com'],
  template: {
    name: 'orderConfirmation', // or 'paymentConfirmed'
    data: {
      orderNumber: 'ABC123',
      customerName: 'John Doe',
      items: [...],
      total: 100.00,
      downloadLinks: [...] // Only for digital downloads
    }
  }
}
```

## Notes

- Digital download links use Firebase Storage signed URLs (7-day expiration)
- Email sending happens automatically via Firestore triggers
- No code changes needed once extension is configured
- Free SendGrid tier allows 100 emails/day