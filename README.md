# Fuzion Order - Travel Ball Team Photo Ordering System

A web application for ordering photos of travel ball teams with package selection and Venmo payment integration.

## Features

- **Admin Dashboard**
  - Upload player data via CSV
  - Upload and assign photos to players
  - Manage orders and payment status
  - View all players in the system

- **Player/Parent Portal**
  - Simple login with player name and jersey number
  - Gallery view of player photos
  - Package selection (Legend, MVP, Champ, G.O.A.T.)
  - À la carte print ordering
  - Shopping cart functionality
  - Venmo payment integration

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Firebase account

### Installation

1. Install dependencies:
```bash
npm install
```

2. Environment variables are already configured in `.env` file

3. Run the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## Usage Guide

### For Administrators

1. **Initial Setup**
   - Navigate to `/admin/login`
   - Create an admin account in Firebase Console
   - Sign in with your credentials

2. **Upload Players**
   - Go to "Upload CSV" in the admin dashboard
   - Prepare a CSV file with columns: firstName, lastName, jerseyNumber, parentEmail, parentPhone
   - Drag and drop or select the CSV file
   - Review the data and click "Upload to Database"

3. **Upload Photos**
   - Go to "Upload Images" in the admin dashboard
   - Select a player from the dropdown
   - Drag and drop multiple images
   - Click "Upload Images" to assign them to the player

4. **Manage Orders**
   - Go to "Orders" to view all orders
   - Update order status (pending, processing, fulfilled)
   - Mark payments as received when confirmed via Venmo

### For Parents/Players

1. **Access Gallery**
   - Go to the homepage
   - Click "View My Photos"
   - Enter player's first name, last name, and jersey number
   - Click "View Gallery"

2. **Order Photos**
   - Browse the photo gallery
   - Hover over a photo and select either "Package" or "Prints"
   - Choose your desired package or print quantities
   - Items are added to your cart

3. **Checkout**
   - Click the cart button to view your order
   - Adjust quantities or remove items as needed
   - Enter customer information
   - Click "Place Order & Pay with Venmo"
   - You'll be redirected to Venmo to complete payment
   - Include the order number in your Venmo payment note

## Package Pricing

- **Legend Package** - $55
  - 1x 8x10
  - 4x 5x7
  - 4x 4x5
  - 8x wallets

- **MVP Package** - $45
  - 1x 8x10
  - 2x 5x7
  - 4x 4x5

- **Champ Package** - $35
  - 1x 5x7
  - 4x 4x5
  - 4x wallets

- **G.O.A.T. Package** - $25
  - 1x 5x7
  - 4x wallets

## À La Carte Prints

- 8x10 Print - $25
- 5x7 Print - $20
- 4x5 Print - $20
- Wallet Prints - $20
- Specialty items available (magnets, keychains, banners)

## Important Notes

- Replace `YourVenmoUsername` in `src/pages/Checkout.tsx` with your actual Venmo username
- Set up Firebase Authentication for admin users
- Configure Firebase Security Rules for production
- Test Venmo integration thoroughly before going live

## Tech Stack

- React with TypeScript
- Tailwind CSS for styling
- Firebase (Firestore, Storage, Auth)
- React Router for navigation
- Vite for build tooling

## Support

For issues or questions, please contact the development team.