import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import Papa from 'papaparse';
import { collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../../services/firebase';
import { FileText, CheckCircle, XCircle, FolderOpen } from 'lucide-react';
import imageCompression from 'browser-image-compression';

interface CSVRow {
  firstname: string;
  lastname: string;
  password: string;
  images: string;
}

const UploadCSV = () => {
  const [csvData, setCsvData] = useState<CSVRow[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });

  const onDropCSV = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      Papa.parse(file, {
        header: true,
        complete: (results) => {
          const data = results.data as CSVRow[];
          setCsvData(data.filter(row => row.firstname && row.lastname && row.password));
          setUploadStatus('idle');
          setMessage('');
        },
        error: (error) => {
          setMessage(`Error parsing CSV: ${error.message}`);
          setUploadStatus('error');
        }
      });
    }
  }, []);

  const handleFolderSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const imageFilesArray = Array.from(files).filter(file => 
        file.type.startsWith('image/')
      );
      setImageFiles(imageFilesArray);
      setUploadStatus('idle');
      setMessage('');
    }
  }, []);

  const { getRootProps: getCSVRootProps, getInputProps: getCSVInputProps, isDragActive: isCSVDragActive } = useDropzone({
    onDrop: onDropCSV,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.csv']
    },
    maxFiles: 1
  });

  const parseImages = (imagesString: string): string[] => {
    if (!imagesString) return [];
    return imagesString
      .replace(/^"|"$/g, '')
      .split(',')
      .map(img => img.trim())
      .filter(img => img.length > 0);
  };

  const uploadImageToStorage = async (file: File): Promise<{ thumbnail: string; full: string }> => {
    try {
      console.log('Uploading file:', file.name, 'Type:', file.type, 'Size:', file.size);
      
      // Create thumbnail
      const thumbnailOptions = {
        maxSizeMB: 0.1, // 100KB max
        maxWidthOrHeight: 400, // 400px max dimension
        useWebWorker: true,
        fileType: 'image/jpeg' as const
      };
      
      const compressedFile = await imageCompression(file, thumbnailOptions);
      
      // Upload thumbnail
      const thumbnailRef = ref(storage, `team-photos/thumbnails/${file.name}`);
      const thumbnailSnapshot = await uploadBytes(thumbnailRef, compressedFile);
      const thumbnailUrl = await getDownloadURL(thumbnailSnapshot.ref);
      
      // Upload full-size image
      const fullRef = ref(storage, `team-photos/full/${file.name}`);
      const fullSnapshot = await uploadBytes(fullRef, file);
      const fullUrl = await getDownloadURL(fullSnapshot.ref);
      
      console.log('Successfully uploaded:', file.name, 'Thumbnail:', thumbnailUrl, 'Full:', fullUrl);
      return { thumbnail: thumbnailUrl, full: fullUrl };
    } catch (error: any) {
      console.error('Error uploading file:', file.name, error);
      throw error;
    }
  };

  const uploadToFirebase = async () => {
    if (csvData.length === 0) {
      setMessage('Please upload a CSV file first');
      setUploadStatus('error');
      return;
    }

    setUploading(true);
    setUploadStatus('idle');
    setMessage('');
    setUploadProgress({ current: 0, total: csvData.length + imageFiles.length });

    try {
      // Step 1: Upload all images to Firebase Storage
      const imageUrlMap: Record<string, { thumbnail: string; full: string }> = {};
      
      if (imageFiles.length > 0) {
        setMessage('Uploading and creating thumbnails...');
        console.log('Total images to upload:', imageFiles.length);
        for (let i = 0; i < imageFiles.length; i++) {
          const file = imageFiles[i];
          try {
            const urls = await uploadImageToStorage(file);
            imageUrlMap[file.name] = urls;
            setUploadProgress(prev => ({ ...prev, current: i + 1 }));
          } catch (uploadError) {
            console.error(`Failed to upload ${file.name}:`, uploadError);
            setMessage(`Error uploading ${file.name}. Check console for details.`);
            // Continue with other files
          }
        }
        console.log('Image URL map:', imageUrlMap);
      }

      // Step 2: Create player records with image URLs
      setMessage('Creating player records...');
      let successCount = 0;
      let skipCount = 0;

      for (const row of csvData) {
        const playersRef = collection(db, 'players');
        const q = query(
          playersRef,
          where('password', '==', row.password)
        );
        
        const existingPlayer = await getDocs(q);
        
        if (existingPlayer.empty) {
          const imagesList = parseImages(row.images);
          
          // Map image filenames to URLs (if images were uploaded)
          const galleryImages = imagesList.map(filename => {
            // If we uploaded the image, use the Firebase URLs
            if (imageUrlMap[filename]) {
              return imageUrlMap[filename];
            }
            // Otherwise, create URLs for existing images (backward compatibility)
            return {
              thumbnail: `https://firebasestorage.googleapis.com/v0/b/fuzion-ordering.firebasestorage.app/o/team-photos%2Fthumbnails%2F${encodeURIComponent(filename)}?alt=media`,
              full: `https://firebasestorage.googleapis.com/v0/b/fuzion-ordering.firebasestorage.app/o/team-photos%2Ffull%2F${encodeURIComponent(filename)}?alt=media`
            };
          });
          
          await addDoc(collection(db, 'players'), {
            firstName: row.firstname,
            lastName: row.lastname,
            password: row.password,
            galleryImages: galleryImages,
            createdAt: new Date()
          });
          successCount++;
        } else {
          skipCount++;
        }
        setUploadProgress(prev => ({ 
          ...prev, 
          current: imageFiles.length + successCount + skipCount 
        }));
      }

      setMessage(`Successfully uploaded ${successCount} players. ${skipCount > 0 ? `Skipped ${skipCount} existing players.` : ''}`);
      setUploadStatus('success');
      setCsvData([]);
      setImageFiles([]);
    } catch (error) {
      setMessage('Error uploading data. Please try again.');
      setUploadStatus('error');
      console.error(error);
    } finally {
      setUploading(false);
      setUploadProgress({ current: 0, total: 0 });
    }
  };

  // Get all unique images referenced in CSV
  const referencedImages = new Set<string>();
  csvData.forEach(row => {
    parseImages(row.images).forEach(img => referencedImages.add(img));
  });

  // Check which images are uploaded
  const uploadedImageNames = new Set(imageFiles.map(f => f.name));
  const missingImages = Array.from(referencedImages).filter(img => !uploadedImageNames.has(img));

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Upload Team Data</h2>
      
      {/* CSV Upload */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h3 className="text-lg font-semibold mb-4">Step 1: Upload Player CSV</h3>
        <div {...getCSVRootProps()} className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          isCSVDragActive ? 'border-blue-500 bg-blue-50' : csvData.length > 0 ? 'border-green-500 bg-green-50' : 'border-gray-300 hover:border-gray-400'
        }`}>
          <input {...getCSVInputProps()} />
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          {isCSVDragActive ? (
            <p className="text-lg">Drop the CSV file here...</p>
          ) : csvData.length > 0 ? (
            <div>
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2" />
              <p className="text-lg font-semibold">{csvData.length} players loaded</p>
              <p className="text-sm text-gray-500">Click to replace CSV</p>
            </div>
          ) : (
            <div>
              <p className="text-lg mb-2">Drag & drop a CSV file here, or click to select</p>
              <p className="text-sm text-gray-500">Format: firstname, lastname, password, images</p>
            </div>
          )}
        </div>
      </div>

      {/* Images Upload - Only show if CSV is loaded */}
      {csvData.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">Step 2: Select Photo Folder (Optional)</h3>
          <p className="text-sm text-gray-600 mb-4">
            Select the folder containing all team photos. The CSV references {referencedImages.size} unique images.
          </p>
          
          {missingImages.length > 0 && imageFiles.length > 0 && (
            <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
              <p className="text-sm text-yellow-800">
                Missing images: {missingImages.join(', ')}
              </p>
            </div>
          )}

          <div className="border-2 border-dashed rounded-lg p-8 text-center">
            <input
              type="file"
              onChange={handleFolderSelect}
              webkitdirectory=""
              directory=""
              multiple
              className="hidden"
              id="folder-input"
            />
            <label 
              htmlFor="folder-input"
              className={`cursor-pointer block transition-colors ${
                imageFiles.length > 0 ? 'text-green-600' : 'text-gray-600'
              }`}
            >
              <FolderOpen className={`w-12 h-12 mx-auto mb-4 ${
                imageFiles.length > 0 ? 'text-green-500' : 'text-gray-400'
              }`} />
              {imageFiles.length > 0 ? (
                <div>
                  <p className="text-lg font-semibold">{imageFiles.length} images found in folder</p>
                  <p className="text-sm text-gray-500">Click to select a different folder</p>
                </div>
              ) : (
                <div>
                  <p className="text-lg mb-2 font-medium">Click to select photo folder</p>
                  <p className="text-sm text-gray-500">Select the folder containing all team photos</p>
                  <p className="text-xs text-gray-400 mt-2">If images are already uploaded to Firebase, you can skip this step</p>
                </div>
              )}
            </label>
          </div>
        </div>
      )}

      {/* Preview and Upload Button */}
      {csvData.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">
              Ready to Upload
            </h3>
            <button
              onClick={uploadToFirebase}
              disabled={uploading}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? `Uploading... ${uploadProgress.current}/${uploadProgress.total}` : 'Upload Everything'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-gray-50 p-3 rounded">
              <p className="font-semibold">Players to create:</p>
              <p className="text-2xl font-bold text-blue-600">{csvData.length}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded">
              <p className="font-semibold">Images to upload:</p>
              <p className="text-2xl font-bold text-green-600">{imageFiles.length}</p>
            </div>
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
    </div>
  );
};

export default UploadCSV;