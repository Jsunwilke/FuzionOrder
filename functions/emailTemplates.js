// Professional email templates for Fuzion Photos

exports.getOrderConfirmationEmail = (order, orderId) => {
  const orderNumber = orderId.slice(-6).toUpperCase();
  
  // Get unique images from order items and extract filenames
  const orderedImages = [...new Set(order.items
    .filter(item => item.imageId)
    .map(item => {
      // Extract filename from the full URL or use as-is if already a filename
      const imageId = item.imageId;
      
      // If it's a full URL, extract the filename
      if (imageId && imageId.includes('firebasestorage.googleapis.com')) {
        // Try to extract from team-photos/full/ path
        if (imageId.includes('team-photos%2Ffull%2F')) {
          const parts = imageId.split('team-photos%2Ffull%2F');
          if (parts[1]) {
            return decodeURIComponent(parts[1].split('?')[0]);
          }
        }
        // Try to extract from team-photos/ path (old format)
        else if (imageId.includes('team-photos%2F')) {
          const parts = imageId.split('team-photos%2F');
          if (parts[1]) {
            return decodeURIComponent(parts[1].split('?')[0]);
          }
        }
      }
      
      // If it's already just a filename or couldn't extract, return as-is
      return imageId;
    }))];
  
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Order Confirmation - Jason Wilkey Photography</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f7f7f7;">
  <table role="presentation" style="width: 100%; border-collapse: collapse;">
    <tr>
      <td align="center" style="padding: 40px 0;">
        <table role="presentation" style="width: 600px; max-width: 100%; background-color: #ffffff; border-radius: 4px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
          
          <!-- Header -->
          <tr>
            <td style="background-color: #1e40af; padding: 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 600; letter-spacing: 1px;">JASON WILKEY PHOTOGRAPHY</h1>
              <p style="margin: 8px 0 0 0; color: #dbeafe; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">Premium Sports Photography</p>
            </td>
          </tr>
          
          <!-- Order Confirmation -->
          <tr>
            <td style="padding: 30px 30px 20px;">
              <h2 style="margin: 0; color: #111827; font-size: 22px; font-weight: 600;">Order Confirmed</h2>
              <p style="margin: 8px 0 0 0; color: #6b7280; font-size: 16px;">Order #${orderNumber}</p>
            </td>
          </tr>
          
          <!-- Customer Info -->
          <tr>
            <td style="padding: 0 30px 20px;">
              <p style="margin: 0; color: #374151; font-size: 16px; line-height: 1.6;">
                Hi <strong>${order.playerName}</strong>,
              </p>
              <p style="margin: 10px 0; color: #6b7280; font-size: 15px; line-height: 1.6;">
                Thank you for your order. We've received your request and it's being processed. 
                Please complete your payment using the instructions below.
              </p>
            </td>
          </tr>
          
          ${orderedImages.length > 0 ? `
          <!-- Image Preview -->
          <tr>
            <td style="padding: 0 30px 25px;">
              <div style="border: 1px solid #e5e7eb; border-radius: 4px; padding: 15px; background-color: #f9fafb;">
                <p style="margin: 0 0 12px 0; color: #374151; font-size: 14px; font-weight: 600;">Selected Images:</p>
                <div style="display: table; width: 100%;">
                  ${orderedImages.slice(0, 4).map(filename => `
                    <div style="display: inline-block; margin: 0 8px 8px 0;">
                      <img src="https://firebasestorage.googleapis.com/v0/b/fuzion-ordering.firebasestorage.app/o/team-photos%2Fthumbnails%2F${encodeURIComponent(filename)}?alt=media" 
                           alt="${filename}" 
                           style="width: 120px; height: 150px; object-fit: cover; border-radius: 4px; border: 1px solid #e5e7eb;">
                      <p style="margin: 4px 0 0 0; color: #6b7280; font-size: 11px; text-align: center; max-width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${filename}</p>
                    </div>
                  `).join('')}
                  ${orderedImages.length > 4 ? `
                    <div style="display: inline-block; margin: 0 8px 8px 0; width: 120px; height: 150px; background-color: #f3f4f6; border-radius: 4px; border: 1px solid #e5e7eb; text-align: center; line-height: 150px;">
                      <span style="color: #6b7280; font-size: 14px;">+${orderedImages.length - 4} more</span>
                    </div>
                  ` : ''}
                </div>
              </div>
            </td>
          </tr>
          ` : ''}
          
          <!-- Order Details -->
          <tr>
            <td style="padding: 0 30px 25px;">
              <table role="presentation" style="width: 100%; border: 1px solid #e5e7eb; border-radius: 4px;">
                <tr>
                  <td style="padding: 20px;">
                    <h3 style="margin: 0 0 15px 0; color: #111827; font-size: 16px; font-weight: 600;">
                      Order Summary
                    </h3>
                    ${order.items.map(item => `
                      <div style="padding: 12px 0; border-bottom: 1px solid #f3f4f6;">
                        <table role="presentation" style="width: 100%;">
                          <tr>
                            <td style="color: #374151; font-size: 14px;">
                              ${item.name}
                              ${item.imageId ? (() => {
                                // Extract filename from URL or use as-is if already a filename
                                let filename = item.imageId;
                                if (item.imageId && item.imageId.includes('firebasestorage.googleapis.com')) {
                                  if (item.imageId.includes('team-photos%2Ffull%2F')) {
                                    const parts = item.imageId.split('team-photos%2Ffull%2F');
                                    if (parts[1]) {
                                      filename = decodeURIComponent(parts[1].split('?')[0]);
                                    }
                                  } else if (item.imageId.includes('team-photos%2F')) {
                                    const parts = item.imageId.split('team-photos%2F');
                                    if (parts[1]) {
                                      filename = decodeURIComponent(parts[1].split('?')[0]);
                                    }
                                  }
                                }
                                return `<br><span style="color: #9ca3af; font-size: 12px;">${filename}</span>`;
                              })() : ''}
                              ${item.productId === 'digital-download' ? 
                                '<br><span style="display: inline-block; margin-top: 4px; background: #dbeafe; color: #1e40af; padding: 2px 6px; border-radius: 2px; font-size: 11px; font-weight: 500;">DIGITAL</span>' : 
                                ''}
                            </td>
                            <td style="text-align: right; color: #374151; vertical-align: top;">
                              <span style="color: #6b7280; font-size: 13px;">Qty: ${item.quantity}</span><br>
                              <strong style="font-size: 15px;">$${(item.price * item.quantity).toFixed(2)}</strong>
                            </td>
                          </tr>
                        </table>
                      </div>
                    `).join('')}
                    <div style="padding: 15px 0 0 0;">
                      <table role="presentation" style="width: 100%;">
                        <tr>
                          <td style="color: #111827; font-size: 18px; font-weight: 600;">
                            Total Due
                          </td>
                          <td style="text-align: right; color: #111827; font-size: 20px; font-weight: 600;">
                            $${order.total.toFixed(2)}
                          </td>
                        </tr>
                      </table>
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Payment Instructions -->
          <tr>
            <td style="padding: 0 30px 30px;">
              <div style="background-color: #f0f9ff; border: 1px solid #bfdbfe; border-radius: 4px; padding: 20px; text-align: center;">
                <h3 style="margin: 0 0 12px 0; color: #1e40af; font-size: 18px; font-weight: 600;">
                  Payment Instructions
                </h3>
                <p style="margin: 0 0 16px 0; color: #374151; font-size: 15px;">
                  Send <strong style="color: #111827; font-size: 18px;">$${order.total.toFixed(2)}</strong> via Venmo to:
                </p>
                <div style="background: white; border: 1px solid #e5e7eb; border-radius: 4px; padding: 15px; margin: 0 auto 16px; max-width: 280px;">
                  <p style="margin: 0; color: #111827; font-size: 20px; font-weight: 600;">
                    @jsunwilke
                  </p>
                  <p style="margin: 8px 0 0 0; color: #6b7280; font-size: 13px;">
                    Include Order #${orderNumber} in payment note
                  </p>
                </div>
                <a href="https://venmo.com/jsunwilke?txn=pay&amount=${order.total.toFixed(2)}&note=${encodeURIComponent(`Order #${orderNumber} - ${order.playerName}`)}" 
                   style="display: inline-block; background-color: #1e40af; color: white; padding: 10px 24px; text-decoration: none; border-radius: 4px; font-weight: 500; font-size: 15px;">
                  Pay with Venmo
                </a>
              </div>
            </td>
          </tr>
          
          ${order.items.some(item => item.productId === 'digital-download') ? `
          <!-- Digital Download Notice -->
          <tr>
            <td style="padding: 0 30px 30px;">
              <div style="background: #fef3c7; border: 1px solid #fde68a; padding: 15px; border-radius: 4px;">
                <p style="margin: 0; color: #92400e; font-weight: 600; font-size: 14px;">
                  Digital Download Included
                </p>
                <p style="margin: 8px 0 0 0; color: #78350f; font-size: 13px; line-height: 1.5;">
                  Your high-resolution digital files will be sent to this email address once payment is confirmed.
                </p>
              </div>
            </td>
          </tr>
          ` : ''}
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 25px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0 0 8px 0; color: #6b7280; font-size: 13px;">
                Questions? Contact us at jsunwilke@gmail.com
              </p>
              <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                © 2024 Jason Wilkey Photography. All rights reserved.
              </p>
            </td>
          </tr>
          
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
};

exports.getPaymentConfirmedEmail = (order, orderId, hasDigitalDownload, downloadLinks = []) => {
  const orderNumber = orderId.slice(-6).toUpperCase();
  
  // Get unique images from order items and extract filenames
  const orderedImages = [...new Set(order.items
    .filter(item => item.imageId)
    .map(item => {
      // Extract filename from the full URL or use as-is if already a filename
      const imageId = item.imageId;
      
      // If it's a full URL, extract the filename
      if (imageId && imageId.includes('firebasestorage.googleapis.com')) {
        // Try to extract from team-photos/full/ path
        if (imageId.includes('team-photos%2Ffull%2F')) {
          const parts = imageId.split('team-photos%2Ffull%2F');
          if (parts[1]) {
            return decodeURIComponent(parts[1].split('?')[0]);
          }
        }
        // Try to extract from team-photos/ path (old format)
        else if (imageId.includes('team-photos%2F')) {
          const parts = imageId.split('team-photos%2F');
          if (parts[1]) {
            return decodeURIComponent(parts[1].split('?')[0]);
          }
        }
      }
      
      // If it's already just a filename or couldn't extract, return as-is
      return imageId;
    }))];
  
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Payment Confirmed - Jason Wilkey Photography</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f7f7f7;">
  <table role="presentation" style="width: 100%; border-collapse: collapse;">
    <tr>
      <td align="center" style="padding: 40px 0;">
        <table role="presentation" style="width: 600px; max-width: 100%; background-color: #ffffff; border-radius: 4px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
          
          <!-- Header -->
          <tr>
            <td style="background-color: #1e40af; padding: 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 600; letter-spacing: 1px;">JASON WILKEY PHOTOGRAPHY</h1>
              <p style="margin: 8px 0 0 0; color: #dbeafe; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">Premium Sports Photography</p>
            </td>
          </tr>
          
          <!-- Payment Confirmed -->
          <tr>
            <td style="padding: 30px 30px 20px;">
              <div style="background-color: #dcfce7; border: 1px solid #86efac; padding: 15px; border-radius: 4px;">
                <h2 style="margin: 0; color: #14532d; font-size: 20px; font-weight: 600;">Payment Received</h2>
                <p style="margin: 8px 0 0 0; color: #166534; font-size: 15px;">Thank you for your payment</p>
              </div>
            </td>
          </tr>
          
          <!-- Message -->
          <tr>
            <td style="padding: 0 30px 20px;">
              <p style="margin: 0; color: #374151; font-size: 16px; line-height: 1.6;">
                Hi <strong>${order.playerName}</strong>,
              </p>
              <p style="margin: 10px 0; color: #6b7280; font-size: 15px; line-height: 1.6;">
                We've received your payment for Order #${orderNumber}. 
                ${hasDigitalDownload ? 
                  'Your digital downloads are ready. See below to access your high-resolution images.' : 
                  'Your order is now being processed and will be ready soon.'}
              </p>
            </td>
          </tr>
          
          ${orderedImages.length > 0 ? `
          <!-- Image Preview -->
          <tr>
            <td style="padding: 0 30px 25px;">
              <div style="border: 1px solid #e5e7eb; border-radius: 4px; padding: 15px; background-color: #f9fafb;">
                <p style="margin: 0 0 12px 0; color: #374151; font-size: 14px; font-weight: 600;">Your Images:</p>
                <div style="display: table; width: 100%;">
                  ${orderedImages.slice(0, 4).map(filename => `
                    <div style="display: inline-block; margin: 0 8px 8px 0;">
                      <img src="https://firebasestorage.googleapis.com/v0/b/fuzion-ordering.firebasestorage.app/o/team-photos%2Fthumbnails%2F${encodeURIComponent(filename)}?alt=media" 
                           alt="${filename}" 
                           style="width: 120px; height: 150px; object-fit: cover; border-radius: 4px; border: 1px solid #e5e7eb;">
                      <p style="margin: 4px 0 0 0; color: #6b7280; font-size: 11px; text-align: center; max-width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${filename}</p>
                    </div>
                  `).join('')}
                  ${orderedImages.length > 4 ? `
                    <div style="display: inline-block; margin: 0 8px 8px 0; width: 120px; height: 150px; background-color: #f3f4f6; border-radius: 4px; border: 1px solid #e5e7eb; text-align: center; line-height: 150px;">
                      <span style="color: #6b7280; font-size: 14px;">+${orderedImages.length - 4} more</span>
                    </div>
                  ` : ''}
                </div>
              </div>
            </td>
          </tr>
          ` : ''}
          
          ${hasDigitalDownload && downloadLinks.length > 0 ? `
          <!-- Digital Downloads Section -->
          <tr>
            <td style="padding: 0 30px 30px;">
              <div style="background-color: #f0f9ff; border: 1px solid #bfdbfe; border-radius: 4px; padding: 20px;">
                <h3 style="margin: 0 0 12px 0; color: #1e40af; font-size: 18px; font-weight: 600; text-align: center;">
                  Your Digital Downloads
                </h3>
                <p style="margin: 0 0 16px 0; color: #374151; font-size: 14px; text-align: center;">
                  High-resolution images without watermark
                </p>
                ${downloadLinks.map((imageId) => {
                  // Extract filename from the full URL if it's a URL
                  let filename = imageId;
                  
                  // If it's a full URL, extract the filename
                  if (imageId && imageId.includes('firebasestorage.googleapis.com')) {
                    // Try to extract from team-photos/full/ path
                    if (imageId.includes('team-photos%2Ffull%2F')) {
                      const parts = imageId.split('team-photos%2Ffull%2F');
                      if (parts[1]) {
                        filename = decodeURIComponent(parts[1].split('?')[0]);
                      }
                    }
                    // Try to extract from team-photos/ path (old format)
                    else if (imageId.includes('team-photos%2F')) {
                      const parts = imageId.split('team-photos%2F');
                      if (parts[1]) {
                        filename = decodeURIComponent(parts[1].split('?')[0]);
                      }
                    }
                  }
                  
                  // Create download URL using our proxy function
                  const downloadUrl = `https://us-central1-fuzion-ordering.cloudfunctions.net/downloadImage?filename=${encodeURIComponent(filename)}`;
                  
                  return `
                  <a href="${downloadUrl}" 
                     clicktracking="off"
                     style="display: block; background-color: #1e40af; color: white; padding: 12px; margin: 10px auto; text-decoration: none; border-radius: 4px; font-weight: 500; font-size: 15px; text-align: center; max-width: 400px;">
                    Download: ${filename}
                  </a>
                `;
                }).join('')}
                <p style="margin: 16px 0 0 0; color: #6b7280; font-size: 13px; text-align: center;">
                  Downloads expire in 7 days. Please save to your device.
                </p>
              </div>
            </td>
          </tr>
          ` : ''}
          
          <!-- Order Summary -->
          <tr>
            <td style="padding: 0 30px 25px;">
              <table role="presentation" style="width: 100%; border: 1px solid #e5e7eb; border-radius: 4px;">
                <tr>
                  <td style="padding: 20px;">
                    <h3 style="margin: 0 0 15px 0; color: #111827; font-size: 16px; font-weight: 600;">
                      Order Details
                    </h3>
                    <p style="margin: 0 0 8px 0; color: #6b7280; font-size: 14px;">
                      <strong style="color: #374151;">Order Number:</strong> #${orderNumber}
                    </p>
                    <p style="margin: 0 0 15px 0; color: #6b7280; font-size: 14px;">
                      <strong style="color: #374151;">Status:</strong> 
                      <span style="background: #dcfce7; color: #14532d; padding: 2px 8px; border-radius: 2px; font-size: 12px; font-weight: 500;">PROCESSING</span>
                    </p>
                    <div style="border-top: 1px solid #f3f4f6; padding-top: 15px;">
                      ${order.items.map(item => {
                        // Extract filename from URL or use as-is if already a filename
                        let filename = '';
                        if (item.imageId) {
                          filename = item.imageId;
                          if (item.imageId && item.imageId.includes('firebasestorage.googleapis.com')) {
                            if (item.imageId.includes('team-photos%2Ffull%2F')) {
                              const parts = item.imageId.split('team-photos%2Ffull%2F');
                              if (parts[1]) {
                                filename = decodeURIComponent(parts[1].split('?')[0]);
                              }
                            } else if (item.imageId.includes('team-photos%2F')) {
                              const parts = item.imageId.split('team-photos%2F');
                              if (parts[1]) {
                                filename = decodeURIComponent(parts[1].split('?')[0]);
                              }
                            }
                          }
                        }
                        return `
                        <p style="margin: 5px 0; color: #374151; font-size: 14px;">
                          • ${item.name} ${filename ? `(${filename})` : ''} - Qty: ${item.quantity}
                        </p>
                      `;
                      }).join('')}
                    </div>
                    <div style="border-top: 1px solid #f3f4f6; margin-top: 15px; padding-top: 15px;">
                      <p style="margin: 0; color: #111827; font-size: 16px;">
                        <strong>Total Paid:</strong> 
                        <span style="color: #059669; font-size: 18px; font-weight: 600;">$${order.total.toFixed(2)}</span>
                      </p>
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Next Steps -->
          <tr>
            <td style="padding: 0 30px 30px;">
              <div style="background: #fef3c7; border: 1px solid #fde68a; padding: 15px; border-radius: 4px;">
                <p style="margin: 0; color: #92400e; font-weight: 600; font-size: 14px;">
                  What's Next?
                </p>
                <p style="margin: 8px 0 0 0; color: #78350f; font-size: 13px; line-height: 1.5;">
                  ${hasDigitalDownload ? 
                    'Your digital files are ready for download above. Physical prints (if ordered) will be processed and you\'ll be notified when ready for pickup.' :
                    'Your order is being processed. We\'ll notify you when your prints are ready for pickup.'}
                </p>
              </div>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 25px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0 0 8px 0; color: #374151; font-size: 14px;">
                Thank you for choosing Jason Wilkey Photography
              </p>
              <p style="margin: 0 0 8px 0; color: #6b7280; font-size: 13px;">
                Questions? Contact us at jsunwilke@gmail.com
              </p>
              <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                © 2024 Jason Wilkey Photography. All rights reserved.
              </p>
            </td>
          </tr>
          
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
};