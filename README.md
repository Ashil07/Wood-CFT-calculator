# Wood CFT Calculator & Billing System

A mobile-first web application for timber shops to calculate CFT (Cubic Feet) for Round Logs and Cut Sizes, with PDF invoice generation and record management.

## Features

- 📱 **Mobile-First Design** - Optimized for Android phones with minimalistic UI
- 🪵 **Two Calculation Modes**:
  - Round Log: `Cuft = (Perimeter × Perimeter × Length) / 2304`
  - Cut Size: `Cuft = (Length × Breadth × Height × Quantity) / 144`
- ➕ **Multi-Row Entry System** - Add multiple items with instant calculation
- ✅ **Copy-to-Next-Row Checkboxes** - Checkboxes to copy field values to new rows
- 📄 **PDF Export** - Generate professional invoices matching estimate format
- 💾 **Cloud Sync** - Firebase Firestore for multi-device access
- 📱 **Offline Support** - Works offline with IndexedDB cache, syncs when online
- 💾 **Record Management** - Save and load multiple estimates
- 📋 **Saved Records Page** - View, search, and manage all saved records
- 💰 **Billing System** - Calculate rates, GST, and net amount
- ✅ **Input Validation** - Prevents negative values and empty rows
- 🎨 **Improved UI** - Clean, minimalistic design with better spacing and colors
- 📝 **OCR (Google Vision)** - Extract text from images and insert into estimate fields (optional; requires `VITE_GOOGLE_VISION_API_KEY`)

## Installation

1. **Install dependencies:**
```bash
npm install
```

2. **Set up Firebase** (Required for cloud sync):
   - Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
   - Enable Firestore Database
   - Copy your Firebase config
   - Create a `.env` file in the project root (see `env.example`)
   - Add your Firebase configuration values
   - See [FIREBASE_SETUP.md](./FIREBASE_SETUP.md) for detailed instructions

3. **Start development server:**
```bash
npm run dev
```

4. **Build for production:**
```bash
npm run build
```

> **Note:** The app works offline with IndexedDB even without Firebase. Firebase enables cloud sync across devices.

## Usage

### Home Page (Calculator)
1. **Select Calculation Mode**: Choose between Round Log or Cut Size
2. **Enter Estimate Details**: Wood Type, Party Name, Date, Lorry No
3. **Add Items**: Click "➕ Add Row" button at the bottom to add items
4. **Use Copy Checkboxes**: Check boxes next to fields to copy values to next row
5. **Enter Measurements**: Fill in dimensions for each item
6. **View Totals**: Total Nos and Total Cuft are calculated automatically
7. **Add Billing** (Optional): Enter rate per Cuft and GST percentage
8. **Save Record**: Click "💾 Save" button to save the estimate
9. **Generate PDF**: Click "📄 Generate PDF Invoice" button in header
10. **OCR**: Click the "📝 OCR" button in the header to upload an image and extract text (optional).

### Saved Records Page
1. **View All Records**: See all saved estimates
2. **Search**: Use search bar to filter by party name, wood type, or lorry no
3. **Load Record**: Click on a record to load it back into the calculator
4. **Generate PDF**: Click "📄 PDF" button on any record to generate invoice
5. **Delete Record**: Click "🗑️" icon to delete a record

## PDF Format

The generated PDF includes:
- Header: ESTIMATE, Wood Type, Party Name, Date, Mode, Lorry No
- Table: Item Name, Size, Dimensions, Quantity, Nos, Cuft
- Footer: Total Nos, Total Cuft
- Billing: Rate, Amount, GST, Net Amount (if provided)

## Tech Stack

- React 18
- Tailwind CSS
- jsPDF + autoTable
- Vite
- **Firebase Firestore** (Cloud sync)
- **IndexedDB** (Offline cache via Dexie.js)
- localStorage (Fallback)

## Browser Support

- Chrome/Edge (recommended)
- Firefox
- Safari
- Mobile browsers (Android Chrome, iOS Safari)

## License

MIT
