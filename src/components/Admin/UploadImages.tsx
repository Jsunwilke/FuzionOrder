import { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { collection, getDocs, doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../../services/firebase';
import { Upload, Image, CheckCircle, XCircle } from 'lucide-react';
import type { Player } from '../../types/index';

const UploadImages = () => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [selectedPlayer, setSelectedPlayer] = useState<string>('');
  const [images, setImages] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [message, setMessage] = useState('');
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');

  useEffect(() => {
    fetchPlayers();
  }, []);

  const fetchPlayers = async () => {
    try {
      const playersSnapshot = await getDocs(collection(db, 'players'));
      const playersData = playersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Player));
      setPlayers(playersData);
    } catch (error) {
      console.error('Error fetching players:', error);
    }
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setImages(prev => [...prev, ...acceptedFiles]);
    setUploadStatus('idle');
    setMessage('');
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp']
    }
  });

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const uploadImages = async () => {
    if (!selectedPlayer || images.length === 0) {
      setMessage('Please select a player and add images');
      setUploadStatus('error');
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setMessage('');
    setUploadStatus('idle');

    try {
      const uploadedUrls: string[] = [];
      
      for (let i = 0; i < images.length; i++) {
        const image = images[i];
        const timestamp = Date.now();
        const fileName = `${selectedPlayer}/${timestamp}_${image.name}`;
        const storageRef = ref(storage, `players/${fileName}`);
        
        const snapshot = await uploadBytes(storageRef, image);
        const downloadURL = await getDownloadURL(snapshot.ref);
        uploadedUrls.push(downloadURL);
        
        setUploadProgress(Math.round(((i + 1) / images.length) * 100));
      }

      const playerRef = doc(db, 'players', selectedPlayer);
      await updateDoc(playerRef, {
        galleryImages: arrayUnion(...uploadedUrls)
      });

      setMessage(`Successfully uploaded ${images.length} images`);
      setUploadStatus('success');
      setImages([]);
      setSelectedPlayer('');
    } catch (error) {
      setMessage('Error uploading images. Please try again.');
      setUploadStatus('error');
      console.error(error);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Upload Player Images</h2>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Player
        </label>
        <select
          value={selectedPlayer}
          onChange={(e) => setSelectedPlayer(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">Choose a player...</option>
          {players.map(player => (
            <option key={player.id} value={player.id}>
              {player.firstName} {player.lastName}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div {...getRootProps()} className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
        }`}>
          <input {...getInputProps()} />
          <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          {isDragActive ? (
            <p className="text-lg">Drop the images here...</p>
          ) : (
            <div>
              <p className="text-lg mb-2">Drag & drop images here, or click to select</p>
              <p className="text-sm text-gray-500">Supports: PNG, JPG, JPEG, GIF, WebP</p>
            </div>
          )}
        </div>
      </div>

      {images.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">
              <Image className="inline w-5 h-5 mr-2" />
              Selected Images ({images.length})
            </h3>
            <button
              onClick={uploadImages}
              disabled={uploading || !selectedPlayer}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? `Uploading... ${uploadProgress}%` : 'Upload Images'}
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {images.map((image, index) => (
              <div key={index} className="relative group">
                <img
                  src={URL.createObjectURL(image)}
                  alt={image.name}
                  className="w-full h-32 object-cover rounded-lg"
                />
                <button
                  onClick={() => removeImage(index)}
                  className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <XCircle className="w-4 h-4" />
                </button>
                <p className="text-xs text-gray-500 mt-1 truncate">{image.name}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {message && (
        <div className={`mt-4 p-4 rounded-md flex items-center ${
          uploadStatus === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
        }`}>
          {uploadStatus === 'success' ? (
            <CheckCircle className="w-5 h-5 mr-2" />
          ) : (
            <XCircle className="w-5 h-5 mr-2" />
          )}
          {message}
        </div>
      )}

      {uploading && (
        <div className="mt-4">
          <div className="bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadImages;