#!/usr/bin/env node
/**
 * Script untuk download dan extract text dari PDF (Auto-Rotation Proxy)
 */

import axios from 'axios';
import pdfParse from 'pdf-parse';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pkg from 'https-proxy-agent';
const { HttpsProxyAgent } = pkg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const URL = "http://accessibleplaces.maharashtra.gov.in/metodologi_penelitian_kualitatif_lexy_j_moleong.pdf";
const OUTPUT_DIR = path.join(__dirname, 'output');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR);
}

// Fungsi untuk mendapatkan daftar proxy aktif dari API publik
async function getFreshProxies() {
  console.log("🔄 Mengambil daftar proxy aktif terbaru...");
  try {
    // Mengambil proxy dari India (in) yang mendukung protokol http/https
    const response = await axios.get('https://proxylist.geonode.com/api/proxy-list?limit=10&page=1&sort_by=lastChecked&sort_type=desc&country=IN&protocols=http%2chttps', { timeout: 10000 });
    
    if (response.data && response.data.data) {
      return response.data.data.map(p => `http://${p.ip}:${p.port}`);
    }
    return [];
  } catch (error) {
    console.error("⚠️ Gagal mengambil proxy otomatis, mencoba fallback proxy US...");
    try {
      const resFallback = await axios.get('https://api.proxyscrape.com/v2/?request=displayproxies&protocol=http&timeout=10000&country=US&ssl=all&anonymity=all');
      return resFallback.data.split('\r\n').filter(p => p).map(p => `http://${p}`);
    } catch (err) {
      console.error("❌ Gagal mendapatkan proxy dari semua API penyedia.");
      return [];
    }
  }
}

async function downloadPDF(url, outputPath) {
  const proxyList = await getFreshProxies();
  
  if (proxyList.length === 0) {
    console.log("⚠️ Menggunakan koneksi langsung tanpa proxy (Kemungkinan besar akan di-reset)...");
    // Masukkan list proxy manual sebagai cadangan jika API di atas down
    proxyList.push("http://43.249.225.210:80"); 
  }

  // Lakukan perulangan (loop) untuk mencoba setiap proxy sampai ada yang berhasil
  for (let i = 0; i < proxyList.length; i++) {
    const currentProxy = proxyList[i];
    console.log(`\n📥 [Mencoba Proxy ${i + 1}/${proxyList.length}]: ${currentProxy}`);
    
    try {
      const proxyAgent = new HttpsProxyAgent(currentProxy);
      
      const response = await axios({
        method: 'get',
        url: url,
        responseType: 'stream',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        },
        httpAgent: proxyAgent,
        httpsAgent: proxyAgent,
        timeout: 15000 // Timeout 15 detik per proxy agar tidak menunggu terlalu lama jika proxy lambat
      });

      const writer = fs.createWriteStream(outputPath);
      response.data.pipe(writer);

      return await new Promise((resolve, reject) => {
        writer.on('finish', () => {
          const fileSize = fs.statSync(outputPath).size / (1024 * 1024);
          console.log(`\n✅ Berhasil download menggunakan proxy tersebut!`);
          console.log(`📊 Ukuran: ${fileSize.toFixed(2)} MB`);
          resolve(outputPath);
        });
        writer.on('error', (err) => {
          writer.close();
          reject(err);
        });
      });

    } catch (error) {
      console.log(`❌ Proxy ${currentProxy} Gagal (${error.message}). Mencoba proxy berikutnya...`);
    }
  }
  
  return null;
}

async function extractTextFromPDF(pdfPath) {
  console.log(`\n📖 Extract text dari:`, pdfPath);
  try {
    const dataBuffer = fs.readFileSync(pdfPath);
    const data = await pdfParse(dataBuffer);
    
    console.log(`📄 Total halaman: ${data.numpages}`);
    return data.text;
  } catch (error) {
    console.error(`❌ Error extract:`, error.message);
    return null;
  }
}

async function main() {
  console.log("=".repeat(60));
  console.log("🔍 PDF Downloader & Text Extractor Auto-Proxy (Node.js)");
  console.log("=".repeat(60));
  
  const pdfPath = path.join(OUTPUT_DIR, "downloaded.pdf");
  const textPath = path.join(OUTPUT_DIR, "extracted_text.txt");
  
  const downloadedPath = await downloadPDF(URL, pdfPath);
  if (!downloadedPath || !fs.existsSync(downloadedPath)) {
    console.log("\n⚠️ Semua proxy dicoba namun gagal menembus server. Silakan jalankan ulang script beberapa saat lagi untuk mendapatkan list proxy baru.");
    process.exit(1);
  }
  
  const text = await extractTextFromPDF(downloadedPath);
  
  if (text) {
    console.log("\n" + "=".repeat(60));
    console.log("📝 PREVIEW ISI PDF (500 karakter pertama):");
    console.log("=".repeat(60));
    console.log(text.substring(0, 500));
    console.log("...");
    
    fs.writeFileSync(textPath, text, 'utf-8');
    console.log(`\n💾 Full text disimpan ke: ${textPath}`);
    console.log(`📊 Total karakter: ${text.length}`);
  } else {
    console.log("\n❌ Gagal extract text dari PDF");
    process.exit(1);
  }
}

main().catch(err => {
  console.error("Fatal error:", err);
  process.exit(1);
});