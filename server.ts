import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini lazily to avoid crashing on lack of key during build/boot
let aiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  if (aiClient) return aiClient;
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    console.warn("Warning: GEMINI_API_KEY is not configured yet. Using mock AI response mode.");
    return null;
  }
  
  aiClient = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
  return aiClient;
}

// 1. API: Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// 2. API: Parse Telegram Command via Gemini
app.post("/api/parse-telegram", async (req, res) => {
  try {
    const { messageText, currentInventory = [] } = req.body;

    if (!messageText || typeof messageText !== "string") {
      res.status(400).json({ error: "messageText Is required and must be a string." });
      return;
    }

    const ai = getGeminiClient();

    // Mock response if Gemini API key is missing
    if (!ai) {
      // Simulate clever Indonesain parsing locally based on keyword mapping
      const lower = messageText.toLowerCase();
      let action: 'ADD' | 'UPDATE' | 'DELETE' | 'CHECK' | 'LOW_STOCK' | 'HELP' | 'UNKNOWN' = 'UNKNOWN';
      let payload: any = {};
      let explanation = "";

      if (lower.startsWith("/start") || lower.startsWith("/help") || lower.includes("bantuan") || lower.includes("tolong")) {
        action = "HELP";
        explanation = "Halo! Saya adalah Asisten Inventori AI Anda. Berikut adalah perintah Telegram yang bisa Anda gunakan:\n1. ➕ *Tambah barang*: `/add Nama Barang, Kategori, Stok, Harga` atau \"tambah beras 10 box\"\n2. 🔄 *Update Stok*: `/update Nama Barang stok: 50` atau \"ubah stok beras jadi 12\"\n3. 🔍 *Cek stok*: `/check Nama Barang` atau \"cek beras\"\n4. ⚠️ *Stok menipis*: `/lowstock` untuk melihat barang hampir habis\n5. ❌ *Hapus barang*: `/delete Nama Barang`";
      } else if (lower.includes("stok menipis") || lower.includes("lowstock") || lower.includes("tipis") || lower.includes("/lowstock")) {
        action = "LOW_STOCK";
        explanation = "Menganalisis basis data Supabase... Menemukan beberapa produk dengan stok di bawah batas minimal. Laporan telah dimuat di layar utama.";
      } else if (lower.includes("hapus") || lower.includes("delete") || lower.includes("/delete")) {
        action = "DELETE";
        const cleanStr = lower.replace("/delete", "").replace("hapus", "").trim();
        payload.query = cleanStr;
        explanation = `Perintah penghapusan diterima untuk produk "${cleanStr}". Permintaan n8n diproses untuk menghapus item ini dari table 'inventori'.`;
      } else if (lower.includes("tambah") || lower.includes("add") || lower.includes("/add") || lower.includes("insert")) {
        action = "ADD";
        // Simple regex parser
        const cleanStr = messageText.replace(/^\/add\s*/i, "").replace(/^tambah\s*/i, "").trim();
        // search for numbers
        const numMatches = cleanStr.match(/\d+/g);
        const stockVal = numMatches ? parseInt(numMatches[0], 10) : 10;
        const priceVal = numMatches && numMatches[1] ? parseInt(numMatches[1], 10) : 15000;
        
        // simple name extraction before any punctuation or numbers
        let nameVal = cleanStr.split(/[\d,]/)[0].trim();
        if (!nameVal) nameVal = "Produk Baru";

        payload = {
          name: nameVal,
          category: cleanStr.toLowerCase().includes("makan") ? "Makanan" : cleanStr.toLowerCase().includes("minum") ? "Minuman" : "Elektronik",
          stock: stockVal,
          price: priceVal,
          unit: cleanStr.toLowerCase().includes("kg") ? "kg" : cleanStr.toLowerCase().includes("box") ? "box" : "pcs",
          location: "Rak Gudang A Utama",
          sku: "SKU-" + Math.floor(1000 + Math.random() * 9000)
        };

        explanation = `✅ *[MOCK MODE] Berhasil memproses webhook n8n!* Berhasil menambahkan barang baru: *${payload.name}* sebanyak *${payload.stock} ${payload.unit}* dengan harga Rp ${payload.price.toLocaleString('id-ID')}.`;
      } else if (lower.includes("cek") || lower.includes("check") || lower.includes("/check") || lower.includes("cari")) {
        action = "CHECK";
        const cleanStr = messageText.replace(/^\/check\s*/i, "").replace(/^cek\s*/i, "").replace(/^cari\s*/i, "").trim();
        payload.query = cleanStr;
        explanation = `🔍 *[MOCK MODE] Melakukan query Supabase...* Mencari informasi stok untuk barang "${cleanStr}". Hasil pencarian ditampilkan di antarmuka web.`;
      } else if (lower.includes("update") || lower.includes("ubah") || lower.includes("stok") || lower.includes("/update")) {
        action = "UPDATE";
        const cleanStr = messageText.replace(/^\/update\s*/i, "").replace(/^ubah\s*/i, "").trim();
        const numMatches = cleanStr.match(/\d+/g);
        const qty = numMatches ? parseInt(numMatches[0], 10) : 0;
        
        let targetName = cleanStr.split(/[\d]/)[0].trim().replace("stok", "").replace("jadi", "").replace("ubah", "").trim();
        if (!targetName) targetName = "Barang";

        payload = {
          query: targetName,
          stock: qty
        };
        explanation = `🔄 *[MOCK MODE] Webhook n8n diperbarui!* Memperbarui stok untuk "${targetName}" menjadi *${qty} pcs* di tumpukan database Supabase.`;
      } else {
        explanation = "Maaf, perintah kurang jelas. Kirimkan pesan seperti: `/add Kopi, Minuman, 50, 15000` atau kirim `/help` untuk bantuan format telegram.";
      }

      res.json({
        action,
        payload,
        explanation: explanation + "\n\n*(Catatan: Aplikasi berjalan dalam Demo Mode tanpa API Key Gemini. Masukkan Kunci API di Settings > Secrets untuk fungsionalitas AI yang sesungguhnya!)*"
      });
      return;
    }

    // actual Gemini call using google-genai
    const prompt = `Anda adalah otak AI yang berjalan di dalam n8n custom workflow. Anda bertugas menganalisis pesan dari bot Telegram pengguna untuk mengelola inventori gudang secara real-time yang terhubung ke database Supabase. 
    
Tugas Anda adalah:
1. Menganalisis pesan Telegram pengguna.
2. Menentukan tindakan/aksi yang diinginkan:
   - 'ADD': Ingin menambah produk baru ke dalam inventori (nama barang biasanya disebutkan, seringkali beserta kategori, stok, harga, dll.).
   - 'UPDATE': Ingin menambah, mengurangi, atau mengupdate stok barang yang sudah ada.
   - 'DELETE': Ingin menghapus barang dari inventori.
   - 'CHECK': Ingin melihat/mencari info stok barang tertentu.
   - 'LOW_STOCK': Ingin tahu barang apa saja yang stoknya kritis (hampir habis).
   - 'HELP': Meminta panduan cara pakai, menyapa bot, atau mengirim perintah '/start'.
   - 'UNKNOWN': Pesan acak, tidak jelas, atau tidak terkait inventori.
3. Mengisi 'payload' berupa data-data terstruktur:
   - 'name': Nama barang.
   - 'category': Jenis kategori barang, standarkan menjadi salah satu dari: "Elektronik", "Makanan", "Minuman", "Pakaian", "Perabotan", "Alat Tulis", atau "Lain-lain".
   - 'stock': Jumlah stok baru atau stok tambahan dalam bentuk angka bulat.
   - 'price': Harga jual barang per unit (angka saja).
   - 'unit': Satuan barang (e.g. "pcs", "box", "rim", "kg", "liter"). Jika tidak disebutkan, gunakan "pcs".
   - 'location': Lokasi penyimpanan barang jika ada (e.g., "Rak Gudang A", "Lemari 2"). Jika tidak ada, gunakan ketetapan default "Gudang Utama".
   - 'sku': Buat kode SKU acak yang logis dan konsisten (misal: "ELE-8392", "FOOD-2391") jika mendeteksi barang baru, atau kosongkan jika tidak diperlukan.
   - 'query': String umum yang dicari pengguna, misal nama barang untuk dicari (CHECK), dihapus (DELETE), atau dicari saat mengupdate (UPDATE).
4. Menuliskan balasan bot Telegram di 'explanation' dalam Bahasa Indonesia yang profesional, ramah, dan ringkas. Jelaskan bahwa Anda n8n AI webhook berhasil mengeksekusi operasi tersebut ke database Supabase secara real-time.

Daftar Inventori Supabase saat ini (Gunakan data ini untuk mencocokkan jika pengguna merujuk barang lama yang mirip namanya):
${JSON.stringify(currentInventory, null, 2)}

PESAN TELEGRAM PENGGUNA: "${messageText}"`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Anda adalah AI parser handal spesialis data inventori. Output HANYA boleh berupa format JSON yang valid.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            action: { 
              type: Type.STRING, 
              description: "Tindakan inventori yang didapat: ADD, UPDATE, DELETE, CHECK, LOW_STOCK, HELP, atau UNKNOWN" 
            },
            payload: {
              type: Type.OBJECT,
              description: "Data item inventori hasil ekstraksi",
              properties: {
                name: { type: Type.STRING },
                category: { type: Type.STRING },
                stock: { type: Type.NUMBER },
                price: { type: Type.NUMBER },
                unit: { type: Type.STRING },
                location: { type: Type.STRING },
                sku: { type: Type.STRING },
                query: { type: Type.STRING, description: "Nama atau kata kunci barang yang dicari, diubah, atau dihapus" }
              }
            },
            explanation: { 
              type: Type.STRING, 
              description: "Teks balasan Telegram dalam Bahasa Indonesia yang menjelaskan operasi berhasil dilakukan pada database Supabase." 
            }
          },
          required: ["action", "explanation"]
        }
      }
    });

    const resultText = response.text.trim();
    const parsedData = JSON.parse(resultText);
    res.json(parsedData);
  } catch (error: any) {
    console.error("Gemini Error:", error);
    res.status(500).json({ 
      error: "Gagal memproses pesan AI", 
      details: error.message,
      action: "UNKNOWN",
      explanation: "Aduh, sepertinya bot n8n AI sedang sibuk atau konfigurasi API Key bermasalah. Silakan coba sesaat lagi!"
    });
  }
});

// Configure Vite middleware or production server
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    
    // Fallback: If not handled by APIs, pass to Vite
    app.get("*", (req, res, next) => {
      vite.middlewares(req, res, next);
    });
  } else {
    // Production Mode
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

setupServer();
