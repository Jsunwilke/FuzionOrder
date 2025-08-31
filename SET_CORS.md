# Fix Firebase Storage CORS Issue

Run this command to allow uploads from localhost:

```bash
gsutil cors set cors.json gs://fuzion-ordering.appspot.com
```

If you don't have gsutil installed, you can:

1. Install Google Cloud SDK: https://cloud.google.com/sdk/docs/install
2. Or use the Firebase Console to set CORS:
   - Go to https://console.cloud.google.com/storage/browser/fuzion-ordering.appspot.com
   - Click on the bucket
   - Go to the "Configuration" tab
   - Edit CORS configuration

The cors.json file has already been created with the correct settings.