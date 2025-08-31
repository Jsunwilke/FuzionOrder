# IMPORTANT: Firebase Storage CORS Configuration Required

The uploads are being blocked by CORS policy. This is a Firebase Storage bucket configuration issue that must be fixed at the Google Cloud level.

## The Problem
Firebase Storage is rejecting uploads from localhost with CORS errors. This happens when the storage bucket doesn't have CORS configured.

## Solution (Must be done by project owner)

### Option 1: Using Google Cloud Shell (Easiest)
1. Go to https://console.cloud.google.com
2. Select your project: `fuzion-ordering`
3. Click the Cloud Shell icon (terminal icon in top right)
4. In Cloud Shell, run these commands:

```bash
echo '[{"origin": ["*"],"method": ["GET", "HEAD", "PUT", "POST", "DELETE"],"maxAgeSeconds": 3600,"responseHeader": ["*"]}]' > cors.json

gsutil cors set cors.json gs://fuzion-ordering.appspot.com
```

### Option 2: Using Google Cloud Console UI
1. Go to https://console.cloud.google.com/storage/browser?project=fuzion-ordering
2. Click on the bucket `fuzion-ordering.appspot.com`
3. Go to the "Configuration" tab
4. Under "CORS configuration", click "EDIT"
5. Add the CORS configuration and save

### Option 3: Install gcloud locally and run
```bash
# Install gcloud SDK from: https://cloud.google.com/sdk/docs/install
gcloud auth login
gcloud config set project fuzion-ordering
gsutil cors set cors.json gs://fuzion-ordering.appspot.com
```

## Why This Happens
- Firebase Storage uses Google Cloud Storage infrastructure
- By default, browsers block cross-origin requests for security
- CORS must be explicitly configured to allow web apps to upload files
- This is a one-time configuration per storage bucket

## Verification
After setting CORS, test uploads should work immediately without restarting the app.

## Note
This is NOT a code issue - it's a cloud configuration requirement. Many Firebase projects have this pre-configured, which is why you may not have encountered it before.