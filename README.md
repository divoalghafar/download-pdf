# 📄 PDF Downloader & Text Extractor

Script Node.js untuk download dan extract text dari file PDF.

## 🚀 Setup Awal

### 1. Install Dependencies
Buka PowerShell/Command Prompt di folder ini dan jalankan:
```powershell
npm install
```

### 2. Jalankan Script
```powershell
npm start
```

## 📂 Struktur Folder

```
pdf-downloader/
├── download_pdf.js      # Script utama
├── package.json         # Konfigurasi project
├── README.md           # File ini
├── .gitignore          # Exclude files
└── output/             # Folder output (auto-created)
    ├── downloaded.pdf       # PDF yang didownload
    └── extracted_text.txt   # Text hasil extract
```

## 🔧 Requirements

- **Node.js** v14.0.0 atau lebih baru
- **npm** (biasanya otomatis dengan Node.js)

Cek versi:
```powershell
node --version
npm --version
```

Jika belum install, download dari [nodejs.org](https://nodejs.org/)

## 📋 Dependencies

- **axios** - HTTP client untuk download
- **pdf-parse** - Library untuk extract text dari PDF

## ✨ Fitur

✅ Download PDF dari URL  
✅ Extract text dari setiap halaman  
✅ Preview 500 karakter pertama  
✅ Simpan full text ke file `extracted_text.txt`  
✅ Error handling yang proper  

## 🎯 Penggunaan

```powershell
cd pdf-downloader
npm install     # Install dependencies (hanya sekali)
npm start       # Jalankan script
```

Output akan tersimpan di folder `output/`:
- `downloaded.pdf` - File PDF asli
- `extracted_text.txt` - Text hasil extract

## 🔗 URL yang Digunakan

```
http://accessibleplaces.maharashtra.gov.in/metodologi_penelitian_kualitatif_lexy_j_moleong.pdf
```

## ⚠️ Catatan Penting

- File ini mungkin memiliki lisensi/hak cipta. Gunakan sesuai ketentuan yang berlaku.
- Kecepatan download tergantung koneksi internet
- Jika PDF berisi scan/gambar, hasil extract mungkin kurang sempurna

## 🐛 Troubleshooting

### Error: "Command not found: npm"
→ Node.js belum terinstall. Download dari [nodejs.org](https://nodejs.org/)

### Error: "ENOTFOUND accessibleplaces.maharashtra.gov.in"
→ Cek koneksi internet atau URL mungkin tidak valid

### Error: "Module not found"
→ Jalankan `npm install` terlebih dahulu

## 📝 License

ISC
