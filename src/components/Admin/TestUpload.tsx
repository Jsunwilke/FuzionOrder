import { useState } from 'react';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../../services/firebase';

const TestUpload = () => {
  const [uploading, setUploading] = useState(false);
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');
    setUrl('');

    try {
      // Simple direct upload
      const storageRef = ref(storage, `test/${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const downloadUrl = await getDownloadURL(snapshot.ref);
      setUrl(downloadUrl);
      console.log('Upload successful:', downloadUrl);
    } catch (err: any) {
      console.error('Upload error:', err);
      setError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Test Upload</h2>
      <input 
        type="file" 
        onChange={handleFileChange}
        disabled={uploading}
        accept="image/*"
      />
      {uploading && <p>Uploading...</p>}
      {url && (
        <div>
          <p className="text-green-600">Success!</p>
          <img src={url} alt="Uploaded" className="w-32 h-32 object-cover mt-2" />
        </div>
      )}
      {error && <p className="text-red-600">Error: {error}</p>}
    </div>
  );
};

export default TestUpload;