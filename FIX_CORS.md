# Fix Firebase Storage CORS Error

The CORS error needs to be fixed in the Firebase Console. Here are two methods:

## Method 1: Firebase Console (Easiest)
1. Go to https://console.firebase.google.com/project/fuzion-ordering/storage
2. Click on the "Rules" tab
3. Make sure the rules allow write access (already done)

## Method 2: Google Cloud Console
1. Go to https://console.cloud.google.com/storage/browser?project=fuzion-ordering
2. Click on your bucket (fuzion-ordering.appspot.com)
3. Click on "Configuration" tab
4. Click "Edit CORS Configuration"
5. Add this configuration:
```json
[
  {
    "origin": ["*"],
    "method": ["GET", "HEAD", "PUT", "POST", "DELETE"],
    "maxAgeSeconds": 3600,
    "responseHeader": ["*"]
  }
]
```
6. Save

## Method 3: Using Cloud Shell (in Google Cloud Console)
1. Open Cloud Shell in Google Cloud Console
2. Run:
```bash
echo '[{"origin": ["*"],"method": ["GET", "HEAD", "PUT", "POST", "DELETE"],"maxAgeSeconds": 3600,"responseHeader": ["*"]}]' > cors.json
gsutil cors set cors.json gs://fuzion-ordering.appspot.com
```

## Temporary Workaround
For now, you can test the app by:
1. Opening Chrome with disabled security (for testing only):
   - Windows: `chrome.exe --disable-web-security --user-data-dir="C:/temp"`
   - Mac: `open -n -a /Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome --args --user-data-dir="/tmp/chrome_dev_test" --disable-web-security`

**Note: Only use the workaround for testing. The proper fix is to set CORS in the Google Cloud Console.**