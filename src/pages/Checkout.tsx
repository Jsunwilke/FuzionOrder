import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useCart } from '../contexts/CartContext';
import { ShoppingCart, Trash2, CreditCard, ArrowLeft } from 'lucide-react';

const Checkout = () => {
  const { items, removeItem, updateQuantity, total, clearCart } = useCart();
  const [customerInfo, setCustomerInfo] = useState({
    playerName: '',
    parentEmail: '',
    parentPhone: ''
  });
  const [processing, setProcessing] = useState(false);
  const navigate = useNavigate();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCustomerInfo({
      ...customerInfo,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (items.length === 0) {
      alert('Your cart is empty');
      return;
    }

    setProcessing(true);

    try {
      const order = {
        ...customerInfo,
        items: items,
        subtotal: total,
        total: total,
        status: 'pending',
        paymentMethod: 'venmo',
        paymentStatus: 'pending',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const docRef = await addDoc(collection(db, 'orders'), order);
      const orderId = docRef.id;

      // Email will be sent automatically by Cloud Function

      // Generate Venmo payment link (web version for better compatibility)
      const venmoUsername = 'jsunwilke';
      const amount = total.toFixed(2);
      const note = `Order #${orderId.slice(-6).toUpperCase()} - ${customerInfo.playerName}`;
      const venmoUrl = `https://venmo.com/${venmoUsername}?txn=pay&amount=${amount}&note=${encodeURIComponent(note)}`;

      // Clear cart
      clearCart();

      // Show success message with Venmo link
      const confirmed = window.confirm(
        `Order placed successfully!\n\nOrder ID: #${orderId.slice(-6).toUpperCase()}\nTotal: $${amount}\n\nClick OK to open Venmo for payment.`
      );

      if (confirmed) {
        window.location.href = venmoUrl;
      }

      navigate('/');
    } catch (error) {
      console.error('Error creating order:', error);
      alert('Error creating order. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <ShoppingCart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Your Cart is Empty</h2>
          <p className="text-gray-500 mb-6">Add some packages or prints to get started!</p>
          <button
            onClick={() => navigate('/player/login')}
            className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Browse Gallery
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center">
            <button
              onClick={() => navigate(-1)}
              className="mr-4 text-gray-500 hover:text-gray-700"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Cart Items */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
            <div className="bg-white rounded-lg shadow">
              <div className="divide-y divide-gray-200">
                {items.map((item) => {
                  // Extract filename from imageId URL and convert to thumbnail URL
                  let thumbnailUrl = '';
                  let imageName = '';
                  if (item.imageId) {
                    // Convert full image URL to thumbnail URL
                    thumbnailUrl = item.imageId.replace('/full/', '/thumbnails/');
                    // Extract just the clean filename
                    const parts = item.imageId.split('%2F');
                    if (parts.length > 0) {
                      let filename = parts[parts.length - 1];
                      // Remove query parameters
                      filename = filename.split('?')[0];
                      // Decode and clean up the filename
                      imageName = decodeURIComponent(filename);
                      // Remove file extension if present
                      imageName = imageName.replace(/\.(jpg|jpeg|png|gif)$/i, '');
                    }
                  }
                  
                  return (
                    <div key={item.id} className="p-4 flex items-center justify-between">
                      <div className="flex items-center space-x-3 flex-1">
                        {thumbnailUrl && (
                          <div className="flex-shrink-0 w-10">
                            <div className="aspect-[4/5]">
                              <img
                                src={thumbnailUrl}
                                alt={imageName}
                                className="w-full h-full object-contain rounded"
                              />
                            </div>
                          </div>
                        )}
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900">{item.name}</h3>
                          {imageName && (
                            <p className="text-xs text-gray-600">{imageName}</p>
                          )}
                          <p className="text-sm text-gray-500">
                            ${item.price.toFixed(2)} each
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="text-gray-400 hover:text-gray-600 px-2"
                          >
                            -
                          </button>
                          <span className="mx-2 font-medium">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="text-gray-400 hover:text-gray-600 px-2"
                          >
                            +
                          </button>
                        </div>
                        <span className="font-medium text-gray-900 w-20 text-right">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="border-t border-gray-200 p-4">
                <div className="flex justify-between text-lg font-semibold">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Customer Information Form */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Customer Information</h2>
            <form onSubmit={handleSubmitOrder} className="bg-white rounded-lg shadow p-6">
              <div className="space-y-4">
                <div>
                  <label htmlFor="playerName" className="block text-sm font-medium text-gray-700">
                    Player Name
                  </label>
                  <input
                    type="text"
                    id="playerName"
                    name="playerName"
                    required
                    value={customerInfo.playerName}
                    onChange={handleInputChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label htmlFor="parentEmail" className="block text-sm font-medium text-gray-700">
                    Parent Email
                  </label>
                  <input
                    type="email"
                    id="parentEmail"
                    name="parentEmail"
                    required
                    value={customerInfo.parentEmail}
                    onChange={handleInputChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label htmlFor="parentPhone" className="block text-sm font-medium text-gray-700">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    id="parentPhone"
                    name="parentPhone"
                    required
                    value={customerInfo.parentPhone}
                    onChange={handleInputChange}
                    onFocus={(e) => {
                      setTimeout(() => {
                        e.target.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }, 300);
                    }}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="mt-6 bg-blue-50 border border-blue-200 rounded-md p-4">
                <h3 className="font-semibold text-blue-900 mb-2">Payment Instructions</h3>
                <p className="text-sm text-blue-700">
                  After placing your order, you'll be redirected to Venmo to complete payment.
                  Please include the order number in your payment note.
                </p>
              </div>

              <button
                type="submit"
                disabled={processing}
                className="mt-6 w-full flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {processing ? (
                  'Processing...'
                ) : (
                  <>
                    <CreditCard className="w-5 h-5 mr-2" />
                    Place Order & Pay with Venmo
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Checkout;