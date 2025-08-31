# Firebase Rules Deployment

To deploy these security rules to Firebase:

1. Install Firebase CLI (if not already installed):
```bash
npm install -g firebase-tools
```

2. Login to Firebase:
```bash
firebase login
```

3. Initialize Firebase (if not already done):
```bash
firebase init
```
Select:
- Firestore
- Storage
- Hosting (optional)

4. Deploy the rules:
```bash
# Deploy only Firestore rules
firebase deploy --only firestore:rules

# Deploy only Storage rules  
firebase deploy --only storage:rules

# Deploy both
firebase deploy --only firestore:rules,storage:rules

# Deploy everything (rules + hosting if configured)
firebase deploy
```

## Current Rules Summary:

### Firestore Rules:
- **Players**: Public read (for password authentication), admin write
- **Orders**: Public create, admin read/update/delete
- **Admins**: Read-only, manual creation only

### Storage Rules:
- **team-photos/**: Public read, admin write
- **orders/**: Public read, admin write
- All other paths are denied by default

## Testing in Development:
For development, you can temporarily set more permissive rules in the Firebase Console:
1. Go to Firebase Console
2. Select your project
3. Go to Firestore Database → Rules
4. For testing only, you can use:
```
allow read, write: if true;
```
**WARNING**: Never use these permissive rules in production!