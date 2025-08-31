import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../services/firebase';
import type { Player, ImageUrls } from '../types/index';
import { PACKAGES, PRINT_PRODUCTS, SPECIALTY_PRODUCTS, DIGITAL_PRODUCTS } from '../types/index';
import { useCart } from '../contexts/CartContext';
import { ShoppingCart, Package, Image as ImageIcon, Plus, Maximize2, ShoppingBag, Download } from 'lucide-react';
import ImageLightbox from '../components/ImageLightbox';

const GalleryView = () => {
  const { playerId } = useParams<{ playerId: string }>();
  const [player, setPlayer] = useState<Player | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [showProductModal, setShowProductModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'packages' | 'alacarte' | 'downloads'>('packages');
  const [lightboxIndex, setLightboxIndex] = useState<number>(-1);
  const [fullSizeImages, setFullSizeImages] = useState<string[]>([]);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const { addItem, itemCount } = useCart();
  const navigate = useNavigate();

  // Helper function to get image URLs
  const getImageUrls = (image: string | ImageUrls): { thumbnail: string; full: string } => {
    if (typeof image === 'string') {
      // Old format - use the same URL for both
      if (image.startsWith('http')) {
        return { thumbnail: image, full: image };
      }
      const url = `https://firebasestorage.googleapis.com/v0/b/fuzion-ordering.firebasestorage.app/o/team-photos%2F${encodeURIComponent(image)}?alt=media`;
      return { thumbnail: url, full: url };
    }
    // New format with separate thumbnail and full URLs
    return image;
  };

  useEffect(() => {
    if (playerId) {
      fetchPlayer();
    }
  }, [playerId]);

  const fetchPlayer = async () => {
    try {
      const playerRef = doc(db, 'players', playerId!);
      const playerDoc = await getDoc(playerRef);
      if (playerDoc.exists()) {
        const playerData = {
          id: playerDoc.id,
          ...playerDoc.data()
        } as Player;
        setPlayer(playerData);
        
        // Extract full-size images for lightbox
        const fullImages = playerData.galleryImages?.map(img => {
          const urls = getImageUrls(img);
          return urls.full;
        }) || [];
        setFullSizeImages(fullImages);
        
        // Update view tracking
        try {
          await updateDoc(playerRef, {
            lastViewedAt: new Date(),
            viewCount: increment(1)
          });
        } catch (updateError) {
          console.error('Error updating view tracking:', updateError);
          // Don't fail the whole page load if tracking fails
        }
      }
    } catch (error) {
      console.error('Error fetching player:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = (productId: string, quantity: number = 1) => {
    // Find product in any of the product arrays
    const allProducts = [...PACKAGES, ...PRINT_PRODUCTS, ...SPECIALTY_PRODUCTS, ...DIGITAL_PRODUCTS];
    const selectedProduct = allProducts.find(p => p.id === productId);
    const isPackage = PACKAGES.some(p => p.id === productId);
    
    if (selectedProduct && selectedImage) {
      addItem({
        type: isPackage ? 'package' : 'print',
        productId: selectedProduct.id,
        name: selectedProduct.name + (isPackage ? ' Package' : ''),
        price: selectedProduct.price,
        quantity: quantity,
        imageId: selectedImage
      });
      setShowProductModal(false);
      setSelectedImage(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!player) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Player Not Found</h2>
          <button
            onClick={() => navigate('/player/login')}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {player.firstName} {player.lastName}'s Gallery
              </h1>
            </div>
            <button
              onClick={() => navigate('/checkout')}
              className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              <ShoppingCart className="w-5 h-5 mr-2" />
              Cart
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {player.galleryImages && player.galleryImages.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 md:gap-6">
            {player.galleryImages.map((image, index) => {
              const urls = getImageUrls(image);
              const isSelected = selectedImageIndex === index;
              return (
                <div key={index} className="bg-white rounded-lg shadow-md group">
                  <div className="relative aspect-[4/5]">
                    <img
                      src={urls.thumbnail}
                      alt={`Photo ${index + 1}`}
                      className="w-full h-full object-contain rounded-t-lg cursor-pointer touch-manipulation"
                      loading="lazy"
                      onClick={() => {
                        setSelectedImageIndex(isSelected ? null : index);
                        setSelectedImage(urls.full);
                      }}
                    />
                    {/* Action buttons - visible when selected or on desktop hover */}
                    <div className={`absolute bottom-2 left-2 right-2 transition-opacity ${
                      isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                    }`}>
                      <div className="flex gap-1 mb-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setLightboxIndex(index);
                          }}
                          className="flex-1 px-2 py-1.5 bg-black/80 backdrop-blur-sm text-white text-xs rounded hover:bg-black/90 flex items-center justify-center"
                        >
                          <Maximize2 className="w-3 h-3 mr-1" />
                          <span>View</span>
                        </button>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedImage(urls.full);
                          setShowProductModal(true);
                          setSelectedImageIndex(null);
                        }}
                        className="w-full px-2 py-2 bg-blue-600/90 backdrop-blur-sm text-white text-xs rounded hover:bg-blue-700 flex items-center justify-center"
                      >
                        <ShoppingBag className="w-3 h-3 mr-1" />
                        <span>Order Products</span>
                      </button>
                    </div>
                    {/* Selection indicator */}
                    {isSelected && (
                      <div className="absolute inset-0 border-2 border-blue-500 rounded-t-lg pointer-events-none" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <ImageIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Photos Available</h3>
            <p className="text-gray-500">Photos will appear here once they are uploaded.</p>
          </div>
        )}
      </main>

      {/* Product Selection Modal with Tabs */}
      {showProductModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-6 pb-0">
              <h2 className="text-2xl font-bold mb-4">Select Products</h2>
              
              {/* Tab Navigation */}
              <div className="flex space-x-1 border-b">
                <button
                  onClick={() => setActiveTab('packages')}
                  className={`px-4 py-2 font-medium transition-colors ${
                    activeTab === 'packages'
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Package className="w-4 h-4 inline mr-2" />
                  Packages
                </button>
                <button
                  onClick={() => setActiveTab('alacarte')}
                  className={`px-4 py-2 font-medium transition-colors ${
                    activeTab === 'alacarte'
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <ImageIcon className="w-4 h-4 inline mr-2" />
                  À la Carte
                </button>
                <button
                  onClick={() => setActiveTab('downloads')}
                  className={`px-4 py-2 font-medium transition-colors ${
                    activeTab === 'downloads'
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Download className="w-4 h-4 inline mr-2" />
                  Downloads
                </button>
              </div>
            </div>

            {/* Tab Content */}
            <div className="p-6 overflow-y-auto flex-1">
              {/* Packages Tab */}
              {activeTab === 'packages' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {PACKAGES.map((pkg) => (
                    <div key={pkg.id} className="border rounded-lg p-4 hover:border-blue-500">
                      <h3 className="font-bold text-lg mb-2">{pkg.name} Package</h3>
                      <p className="text-2xl font-bold text-blue-600 mb-3">${pkg.price}</p>
                      <ul className="text-sm text-gray-600 mb-4">
                        {pkg.includes.map((item, idx) => (
                          <li key={idx}>• {item.quantity}x {item.size}</li>
                        ))}
                      </ul>
                      <button
                        onClick={() => handleAddProduct(pkg.id)}
                        className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                      >
                        Add to Cart
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* À la Carte Tab */}
              {activeTab === 'alacarte' && (
                <div className="space-y-6">
                  {/* Prints Section */}
                  <div>
                    <h3 className="font-semibold text-lg mb-3 text-gray-700">PRINTS</h3>
                    <div className="space-y-3">
                      {PRINT_PRODUCTS.map((print) => (
                        <div key={print.id} className="border rounded-lg p-4 flex items-center justify-between">
                          <div>
                            <h4 className="font-semibold">{print.name}</h4>
                            <p className="text-lg font-bold text-green-600">${print.price}</p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <input
                              type="number"
                              min="1"
                              defaultValue="1"
                              id={`quantity-${print.id}`}
                              className="w-16 px-2 py-1 border rounded-md"
                            />
                            <button
                              onClick={() => {
                                const input = document.getElementById(`quantity-${print.id}`) as HTMLInputElement;
                                handleAddProduct(print.id, parseInt(input.value));
                              }}
                              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Specialty Items Section */}
                  <div>
                    <h3 className="font-semibold text-lg mb-3 text-gray-700">SPECIALTY ITEMS</h3>
                    <div className="space-y-3">
                      {SPECIALTY_PRODUCTS.map((item) => (
                        <div key={item.id} className="border rounded-lg p-4 flex items-center justify-between">
                          <div>
                            <h4 className="font-semibold">{item.name}</h4>
                            <p className="text-lg font-bold text-green-600">${item.price}</p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <input
                              type="number"
                              min="1"
                              defaultValue="1"
                              id={`quantity-${item.id}`}
                              className="w-16 px-2 py-1 border rounded-md"
                            />
                            <button
                              onClick={() => {
                                const input = document.getElementById(`quantity-${item.id}`) as HTMLInputElement;
                                handleAddProduct(item.id, parseInt(input.value));
                              }}
                              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Downloads Tab */}
              {activeTab === 'downloads' && (
                <div className="space-y-4">
                  {DIGITAL_PRODUCTS.map((product) => (
                    <div key={product.id} className="border rounded-lg p-6 hover:border-blue-500">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-bold text-lg mb-2">
                            <Download className="w-5 h-5 inline mr-2" />
                            {product.name}
                          </h3>
                          <p className="text-2xl font-bold text-blue-600 mb-2">${product.price}</p>
                          <p className="text-sm text-gray-600">
                            High-resolution digital file without watermark.
                            Download link will be sent via email after payment confirmation.
                          </p>
                        </div>
                        <button
                          onClick={() => handleAddProduct(product.id)}
                          className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                        >
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 pt-0">
              <button
                onClick={() => {
                  setShowProductModal(false);
                  setActiveTab('packages'); // Reset to first tab
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Lightbox */}
      {lightboxIndex >= 0 && (
        <ImageLightbox
          images={fullSizeImages}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(-1)}
          onNext={() => setLightboxIndex((prev) => (prev + 1) % fullSizeImages.length)}
          onPrevious={() => setLightboxIndex((prev) => (prev - 1 + fullSizeImages.length) % fullSizeImages.length)}
        />
      )}
    </div>
  );
};

export default GalleryView;