const {onDocumentCreated, onDocumentUpdated} = require('firebase-functions/v2/firestore');
const {onRequest} = require('firebase-functions/v2/https');
const admin = require('firebase-admin');
const sgMail = require('@sendgrid/mail');
const { getOrderConfirmationEmail, getPaymentConfirmedEmail } = require('./emailTemplates');

// Initialize Firebase Admin
admin.initializeApp();

// Initialize SendGrid
// IMPORTANT: Set the SENDGRID_API_KEY in Firebase Functions config
// firebase functions:config:set sendgrid.key="your-api-key"
sgMail.setApiKey(process.env.SENDGRID_API_KEY || '');

// Send email when order is created
exports.sendOrderConfirmationEmail = onDocumentCreated('orders/{orderId}', async (event) => {
    const snap = event.data;
    const order = snap.data();
    const orderId = event.params.orderId;
    
    // Get professional email template
    const emailHtml = getOrderConfirmationEmail(order, orderId);

    const msg = {
      to: order.parentEmail,
      from: 'jsunwilke@gmail.com',
      subject: `Order Confirmation - #${orderId.slice(-6).toUpperCase()} | Jason Wilkey Photography`,
      html: emailHtml
    };

    try {
      await sgMail.send(msg);
      console.log('Order confirmation email sent to:', order.parentEmail);
    } catch (error) {
      console.error('Error sending email:', error);
    }
  });

// Send email when payment is marked as complete
exports.sendPaymentConfirmationEmail = onDocumentUpdated('orders/{orderId}', async (event) => {
    const before = event.data.before.data();
    const after = event.data.after.data();
    const orderId = event.params.orderId;
    
    // Only send email if payment status changed to completed
    if (before.paymentStatus !== 'completed' && after.paymentStatus === 'completed') {
      
      // Check if order has digital downloads
      const hasDigitalDownload = after.items.some(item => item.productId === 'digital-download');
      
      // Get the download links if there are digital downloads
      const downloadLinks = hasDigitalDownload ? 
        after.items
          .filter(item => item.productId === 'digital-download')
          .map(item => item.imageId)
          .filter(Boolean) : [];
      
      // Get professional email template
      const emailHtml = getPaymentConfirmedEmail(after, orderId, hasDigitalDownload, downloadLinks);
      
      const msg = {
        to: after.parentEmail,
        from: 'jsunwilke@gmail.com',
        subject: hasDigitalDownload 
          ? `Your Digital Downloads Are Ready! - Order #${orderId.slice(-6).toUpperCase()} | Jason Wilkey Photography`
          : `Payment Confirmed - Order #${orderId.slice(-6).toUpperCase()} | Jason Wilkey Photography`,
        html: emailHtml
      };

      try {
        await sgMail.send(msg);
        console.log('Payment confirmation email sent to:', after.parentEmail);
      } catch (error) {
        console.error('Error sending email:', error);
      }
    }
  });

// Download proxy function to force file downloads
exports.downloadImage = onRequest({cors: true}, async (req, res) => {
  try {
    // Get filename from query parameter
    const filename = req.query.filename;
    
    if (!filename) {
      res.status(400).send('Filename parameter is required');
      return;
    }
    
    // Get the file from Firebase Storage
    const bucket = admin.storage().bucket('fuzion-ordering.firebasestorage.app');
    const file = bucket.file(`team-photos/full/${filename}`);
    
    // Check if file exists
    const [exists] = await file.exists();
    if (!exists) {
      res.status(404).send('File not found');
      return;
    }
    
    // Get file metadata
    const [metadata] = await file.getMetadata();
    
    // Set headers to force download
    res.set({
      'Content-Type': metadata.contentType || 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'private, max-age=3600'
    });
    
    // Stream the file to the response
    file.createReadStream()
      .on('error', (err) => {
        console.error('Error streaming file:', err);
        res.status(500).send('Error downloading file');
      })
      .pipe(res);
      
  } catch (error) {
    console.error('Error in downloadImage function:', error);
    res.status(500).send('Internal server error');
  }
});