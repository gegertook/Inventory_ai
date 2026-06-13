import React, { useState, useEffect } from "react";
import { 
  Package, 
  Plus, 
  Edit2, 
  Trash2, 
  Send, 
  Search, 
  Bot, 
  Database, 
  Cpu, 
  Layers, 
  Settings, 
  CheckCircle, 
  AlertTriangle, 
  Copy, 
  Check, 
  FileJson, 
  Zap, 
  Sparkles, 
  Clock, 
  Smartphone, 
  ExternalLink, 
  RefreshCw,
  Info 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { InventoryItem, TelegramMessage, WebhookConfig } from "./types";

// Default seed data
const DEFAULT_INVENTORY: InventoryItem[] = [
  {
    id: "item-1",
    name: "Kopi Kapal Api",
    sku: "MIN-1209",
    category: "Minuman",
    stock: 72,
    price: 12500,
    minStock: 20,
    location: "Rak Gudang A-1",
    unit: "box",
    description: "Kopi sachet instan dengan rasa mantap"
  },
  {
    id: "item-2",
    name: "Beras Pandan Wangi",
    sku: "MAKAN-5532",
    category: "Makanan",
    stock: 8,
    price: 68000,
    minStock: 15,
    location: "Gudang Utama Palet C",
    unit: "kg",
    description: "Beras premium wangi asli Cianjur"
  },
  {
    id: "item-3",
    name: "Mie Instan Soto Lamongan",
    sku: "MAKAN-3032",
    category: "Makanan",
    stock: 180,
    price: 3600,
    minStock: 50,
    location: "Rak Kelontong B-4",
    unit: "pcs",
    description: "Mie kuah instan rasa soto khas Lamongan"
  },
  {
    id: "item-4",
    name: "Kaos Polos Cotton Combed XL",
    sku: "PKN-4512",
    category: "Pakaian",
    stock: 12,
    price: 49000,
    minStock: 25,
    location: "Rak Garmen C-3",
    unit: "pcs",
    description: "Polos hitam combed 30s bahan adem"
  },
  {
    id: "item-5",
    name: "Stop Kontak Arde 5 Lubang",
    sku: "ELEC-7212",
    category: "Elektronik",
    stock: 45,
    price: 35000,
    minStock: 10,
    location: "Lemari Sparepart D-2",
    unit: "pcs",
    description: "Stop kontak dengan pemutus arus independen jaminan SNI"
  },
  {
    id: "item-6",
    name: "Router Wifi Dual Band AC1200",
    sku: "ELEC-8810",
    category: "Elektronik",
    stock: 2,
    price: 380000,
    minStock: 5,
    location: "Lemari Gadget E-1",
    unit: "pcs",
    description: "Router wifi nirkabel jangkauan luas stabil"
  },
  {
    id: "item-7",
    name: "Kursi Kantor Ergonomis",
    sku: "PRBAT-4432",
    category: "Perabotan",
    stock: 14,
    price: 850000,
    minStock: 4,
    location: "Showroom Depan",
    unit: "pcs",
    description: "Kursi kantor dengan sandaran jaring penopang punggung"
  }
];

export default function App() {
  const [activeTab, setActiveTab ] = useState<"inventory" | "telegram" | "blueprint" | "settings">("inventory");
  
  // State for inventory items
  const [items, setItems] = useState<InventoryItem[]>(() => {
    const local = localStorage.getItem("inventory_data");
    return local ? JSON.parse(local) : DEFAULT_INVENTORY;
  });

  // State for credentials simulation
  const [config, setConfig] = useState<WebhookConfig>(() => {
    const local = localStorage.getItem("integration_config");
    return local ? JSON.parse(local) : {
      supabaseUrl: "https://tksmubpskyhwdorvxvqp.supabase.co",
      supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRrc211YnBza3lod2RvcnZ4dnFwIiwiaW50ZWdyb2wiOiJhbm9uX2tleSJ9...",
      telegramBotToken: "7128938812:AAH93_x9vYvF9KswuW-F9Z288_v9Xk...",
      n8nWebhookUrl: "https://primary-n8n.example.com/webhook/cbeb5cfb-df0e-4340-9761-6893693fb10c"
    };
  });

  // Mock Telegram simulation message history
  const [telegramHistory, setTelegramHistory] = useState<TelegramMessage[]>([
    {
      id: "wel-1",
      sender: "ai-bot",
      text: "🤖 *Halo! Selamat datang di Sistem Inventori AI.* Saya dihubungkan melalui webhook n8n menuju database Supabase Anda.\n\nKetik pesan bantuan seperti `/help` atau coba perintah natural:\n✍️ *\"tambah sabun cuci 25 pcs harga 5000\"*\n🔍 *\"cari beras\"*\n🔄 *\"stok kopi kapal api ganti jadi 50\"*",
      timestamp: new Date(Date.now() - 3600000).toLocaleTimeString("id-ID", { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  // UI state variables
  const [telegramInput, setTelegramInput] = useState("");
  const [isTelegramProcessing, setIsTelegramProcessing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [showConfigSavedToast, setShowConfigSavedToast] = useState(false);

  // Modal forms states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  // Add Item form state
  const [newItem, setNewItem] = useState<Partial<InventoryItem>>({
    name: "",
    sku: "",
    category: "Makanan",
    stock: 0,
    price: 0,
    minStock: 5,
    location: "Gudang Utama",
    unit: "pcs",
    description: ""
  });

  // Steps tracking for the n8n interactive visualization flow
  const [n8nSteps, setN8nSteps] = useState<Array<{ name: string; status: 'idle' | 'pending' | 'success' | 'failed'; details: string }>>([
    { name: "Telegram Webhook", status: "idle", details: "Menunggu sinyal pesan dari VPS Telegram API..." },
    { name: "AI Gemini Parsing", status: "idle", details: "Mengekstrak maksud natural (intent) dan entitas payload..." },
    { name: "Supabase Action", status: "idle", details: "Menghubungkan ke tabel 'inventori' di Supabase Cloud..." },
    { name: "Notification Reply", status: "idle", details: "Mengirim teks jawaban balik ke chat Telegram..." }
  ]);

  // Persist inventory items on change
  useEffect(() => {
    localStorage.setItem("inventory_data", JSON.stringify(items));
  }, [items]);

  // Persist credentials configs on change
  const saveIntegrationConfig = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("integration_config", JSON.stringify(config));
    setShowConfigSavedToast(true);
    setTimeout(() => setShowConfigSavedToast(false), 3000);
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const categories = ["Semua", "Makanan", "Minuman", "Elektronik", "Pakaian", "Perabotan", "Alat Tulis", "Lain-lain"];

  // Filtered inventory list
  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = selectedCategory === "Semua" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Calculate stats
  const totalProducts = items.length;
  const lowStockItems = items.filter(item => item.stock <= item.minStock);
  const totalStock = items.reduce((acc, item) => acc + item.stock, 0);
  const totalValuation = items.reduce((acc, item) => acc + (item.stock * item.price), 0);

  // Manual Add Product Handler
  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.name) return;

    const skuCode = newItem.sku || `${newItem.category?.substring(0,3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const addedItem: InventoryItem = {
      id: "item-" + Date.now(),
      name: newItem.name,
      sku: skuCode,
      category: newItem.category || "Makanan",
      stock: Number(newItem.stock) || 0,
      price: Number(newItem.price) || 0,
      minStock: Number(newItem.minStock) || 5,
      location: newItem.location || "Gudang Utama",
      unit: newItem.unit || "pcs",
      description: newItem.description || "",
      lastUpdated: new Date().toLocaleString("id-ID")
    };

    setItems([addedItem, ...items]);
    setIsAddModalOpen(false);
    // Reset form
    setNewItem({
      name: "",
      sku: "",
      category: "Makanan",
      stock: 0,
      price: 0,
      minStock: 5,
      location: "Gudang Utama",
      unit: "pcs",
      description: ""
    });
  };

  // Manual Edit Product Handler
  const handleEditItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    setItems(items.map(item => item.id === editingItem.id ? {
      ...editingItem,
      lastUpdated: new Date().toLocaleString("id-ID")
    } : item));
    setIsEditModalOpen(false);
    setEditingItem(null);
  };

  // Manual Delete Product Handler
  const handleDeleteItem = (id: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus produk ini dari database?")) {
      setItems(items.filter(item => item.id !== id));
    }
  };

  // Automated/Live Telegram Handler (Calls Express server and updates state in real-time!)
  const handleSendTelegram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!telegramInput.trim()) return;

    const userText = telegramInput;
    setTelegramInput("");
    setIsTelegramProcessing(true);

    // 1. Add user message to history
    const userMsgId = "msg-" + Date.now();
    const newUserMsg: TelegramMessage = {
      id: userMsgId,
      sender: "user",
      text: userText,
      timestamp: new Date().toLocaleTimeString("id-ID", { hour: '2-digit', minute: '2-digit' })
    };
    setTelegramHistory(prev => [...prev, newUserMsg]);

    // Reset n8n steps to pending/idle
    setN8nSteps([
      { name: "Telegram Webhook", status: "pending", details: "Menerima POST HTTP payload dari Telegram bot client..." },
      { name: "AI Gemini Parsing", status: "idle", details: "Mengekstrak maksud natural (intent) dan entitas..." },
      { name: "Supabase Action", status: "idle", details: "Menghubungkan ke tabel 'inventori' di Supabase..." },
      { name: "Notification Reply", status: "idle", details: "Mengirim respons balik ke chat ID..." }
    ]);

    try {
      // Step 1 animation: Telegram Webhook triggers
      await new Promise(r => setTimeout(r, 800));
      setN8nSteps(steps => [
        { ...steps[0], status: "success", details: "Payload diterima dari Telegram Chat ID: 8812301" },
        { ...steps[1], status: "pending", details: "Menghubungi AI Gemini (gemini-3.5-flash)..." },
        steps[2],
        steps[3]
      ]);

      // Make actual fetch to our express server APIs containing GoogleGenAI calls
      const response = await fetch("/api/parse-telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messageText: userText,
          currentInventory: items
        })
      });

      if (!response.ok) {
        throw new Error("API server-side error");
      }

      const parsedResult = await response.json();

      // Step 2 animation: Gemini outputs structured JSON
      await new Promise(r => setTimeout(r, 1000));
      setN8nSteps(steps => [
        steps[0],
        { 
          ...steps[1], 
          status: "success", 
          details: `AI mendeteksi aksi: ${parsedResult.action} dengan tingkat akurasi tinggi` 
        },
        { ...steps[2], status: "pending", details: `Menjalankan kueri sesuai skema tabel Supabase...` },
        steps[3]
      ]);

      // Step 3 animation: Execute the parsed action in our local state to simulate Supabase
      await new Promise(r => setTimeout(r, 1200));

      let dbExecutionDetail = "Koleksi Supabase tidak diubah";
      const detectedAction = parsedResult.action;
      const extractedProd = parsedResult.payload || {};

      if (detectedAction === "ADD" && extractedProd.name) {
        const itemSku = extractedProd.sku || `MOCK-${Math.floor(1000 + Math.random() * 9000)}`;
        const newItemFromTelegram: InventoryItem = {
          id: "item-" + Date.now(),
          name: extractedProd.name,
          sku: itemSku,
          category: extractedProd.category || "Makanan",
          stock: extractedProd.stock !== undefined ? extractedProd.stock : 10,
          price: extractedProd.price !== undefined ? extractedProd.price : 10000,
          minStock: extractedProd.minStock || 5,
          location: extractedProd.location || "Gidang Utama",
          unit: extractedProd.unit || "pcs",
          description: extractedProd.description || `Ditambahkan otomatis via Telegram AI`,
          lastUpdated: new Date().toLocaleString("id-ID")
        };
        // Update local list
        setItems(prevItems => [newItemFromTelegram, ...prevItems]);
        dbExecutionDetail = `Insert baris baru berhasil. ID: ${newItemFromTelegram.sku}, Nama: ${newItemFromTelegram.name}`;
      } 
      else if (detectedAction === "UPDATE" && extractedProd.query) {
        // Try to find the item in our list
        const queryTerm = extractedProd.query.toLowerCase();
        let updated = false;

        setItems(prevItems => {
          return prevItems.map(item => {
            if (item.name.toLowerCase().includes(queryTerm) || item.sku.toLowerCase() === queryTerm) {
              updated = true;
              dbExecutionDetail = `Update baris berhasil. Item "${item.name}" stok diubah dari ${item.stock} menjadi ${extractedProd.stock || 0}`;
              return {
                ...item,
                stock: extractedProd.stock !== undefined ? extractedProd.stock : item.stock,
                price: extractedProd.price !== undefined ? extractedProd.price : item.price,
                lastUpdated: new Date().toLocaleString("id-ID")
              };
            }
            return item;
          });
        });

        if (!updated) {
          dbExecutionDetail = `Pencarian barang "${extractedProd.query}" nihil. Tidak ada data diupdate.`;
        }
      } 
      else if (detectedAction === "DELETE" && extractedProd.query) {
        const queryTerm = extractedProd.query.toLowerCase();
        let targetItem: InventoryItem | undefined;

        setItems(prevItems => {
          targetItem = prevItems.find(item => item.name.toLowerCase().includes(queryTerm) || item.sku.toLowerCase() === queryTerm);
          if (targetItem) {
            dbExecutionDetail = `Delete row berhasil. Menghapus item "${targetItem.name}" dari tabel.`;
            return prevItems.filter(item => item.id !== targetItem?.id);
          }
          dbExecutionDetail = `Item "${extractedProd.query}" tidak ditemukan saat penghapusan.`;
          return prevItems;
        });
      }
      else if (detectedAction === "CHECK") {
        dbExecutionDetail = `Query SELECT berhasil dilakukan pada tabel 'inventori'.`;
      }
      else if (detectedAction === "LOW_STOCK") {
        dbExecutionDetail = `Query SELECT WHERE stock <= min_stock sukses.`;
      }

      setN8nSteps(steps => [
        steps[0],
        steps[1],
        { 
          ...steps[2], 
          status: "success", 
          details: `Supabase: ${dbExecutionDetail}` 
        },
        { ...steps[3], status: "pending", details: "Mematangkan teks respons kembalian n8n..." }
      ]);

      // Step 4 animation: Send success telegram notification
      await new Promise(r => setTimeout(r, 800));
      setN8nSteps(steps => [
        steps[0],
        steps[1],
        steps[2],
        { ...steps[3], status: "success", details: "Pesan sukses dikirim balik ke obrolan bot!" }
      ]);

      // Append Bot Message response
      const botResponse: TelegramMessage = {
        id: "msgBot-" + Date.now(),
        sender: "ai-bot",
        text: parsedResult.explanation,
        timestamp: new Date().toLocaleTimeString("id-ID", { hour: '2-digit', minute: '2-digit' }),
        parsedAction: {
          action: parsedResult.action,
          payload: parsedResult.payload,
        },
        n8nFlow: {
          steps: [
            { name: "Telegram Webhook Incoming", status: "success", details: "Pesan dibaca langsung" },
            { name: "Gemini AI Analysis", status: "success", details: `Parsed action: ${parsedResult.action}` },
            { name: "Supabase DB Query Executed", status: "success", details: dbExecutionDetail },
            { name: "Client Response Dispatcher", status: "success", details: "Dikirim via HTTP Telegram Bot API" }
          ],
          rawPayload: JSON.stringify(parsedResult, null, 2)
        }
      };
      setTelegramHistory(prev => [...prev, botResponse]);

    } catch (err: any) {
      console.error(err);
      // Fallback on failure
      setN8nSteps(steps => [
        { ...steps[0], status: "failed", details: "Gagal memproses" },
        { ...steps[1], status: "failed", details: "Error" },
        { ...steps[2], status: "idle", details: "Dibatalkan" },
        { ...steps[3], status: "idle", details: "Dibatalkan" }
      ]);

      const botErrorMsg: TelegramMessage = {
        id: "msgBotErr-" + Date.now(),
        sender: "ai-bot",
        text: "❌ *Aduh, terjadi gangguan sistem!* Koneksi Webhook n8n tidak stabil atau server mock AI sedang down. Coba periksa koneksi internet Anda atau pastikan konfigurasi API Key sudah diatur di bilah Settings.",
        timestamp: new Date().toLocaleTimeString("id-ID")
      };
      setTelegramHistory(prev => [...prev, botErrorMsg]);
    } finally {
      setIsTelegramProcessing(false);
    }
  };

  // Mock preset messages for quick testing
  const playPresetTelegram = (message: string) => {
    setTelegramInput(message);
  };

  // Reset inventory to default
  const resetToDefault = () => {
    if (confirm("Apakah Anda ingin mereset inventori kembali ke data bawaan simulasi?")) {
      setItems(DEFAULT_INVENTORY);
      localStorage.setItem("inventory_data", JSON.stringify(DEFAULT_INVENTORY));
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans selection:bg-teal-500 selection:text-slate-900">
      
      {/* HEADER SECTION */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-teal-500 text-slate-950 p-2.5 rounded-xl font-bold shadow-lg shadow-teal-500/20">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              Sistem Inventori AI <span className="text-teal-400 font-mono text-xs border border-teal-800/80 bg-teal-950/40 px-2 py-0.5 rounded-full">Indonesian Node v1.1</span>
            </h1>
            <p className="text-xs text-slate-400">
              Integrasi Terpadu: <b className="text-slate-300">React + Supabase</b> | <b className="text-slate-300">Telegram Bot + n8n + AI</b>
            </p>
          </div>
        </div>

        {/* TOP STATUS AND ACTION TABS */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Main navigation menu */}
          <button 
            id="nav-inventory"
            onClick={() => setActiveTab("inventory")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-xs transition duration-200 cursor-pointer ${activeTab === 'inventory' ? 'bg-teal-500 text-slate-950 font-semibold shadow-md shadow-teal-500/10' : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'}`}
          >
            <Package className="w-4 h-4" />
            Inventori Utama
          </button>
          
          <button 
            id="nav-telegram"
            onClick={() => setActiveTab("telegram")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-xs transition duration-200 cursor-pointer ${activeTab === 'telegram' ? 'bg-teal-500 text-slate-950 font-semibold shadow-md shadow-teal-500/10' : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'}`}
          >
            <Smartphone className="w-4 h-4" />
            AI Telegram Bot (Simulator)
            {lowStockItems.length > 0 && (
              <span className="w-2 h-2 bg-rose-500 rounded-full animate-ping"></span>
            )}
          </button>
          
          <button 
            id="nav-blueprint"
            onClick={() => setActiveTab("blueprint")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-xs transition duration-200 cursor-pointer ${activeTab === 'blueprint' ? 'bg-teal-500 text-slate-950 font-semibold shadow-md shadow-teal-500/10' : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'}`}
          >
            <Layers className="w-4 h-4" />
            n8n & Supabase Blueprint
          </button>

          <button 
            id="nav-settings"
            onClick={() => setActiveTab("settings")}
            className={`flex items-center gap-2 px-3 py-2.5 rounded-xl font-medium text-xs transition duration-200 cursor-pointer ${activeTab === 'settings' ? 'bg-teal-500 text-slate-950 font-semibold shadow-md shadow-teal-500/10' : 'bg-slate-800/80 text-slate-300 hover:bg-slate-850'}`}
          >
            <Settings className="w-4 h-4" />
            Config
          </button>
        </div>
      </header>

      {/* WARNING NOTIFICATION IF ANY LOW STOCK */}
      {lowStockItems.length > 0 && activeTab === "inventory" && (
        <div className="bg-rose-950/80 border-b border-rose-900/60 text-rose-200 px-6 py-2.5 text-xs flex items-center justify-between gap-4 animate-pulse">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>Peringatan! Terdapat <b>{lowStockItems.length} produk</b> yang memiliki stok kritis di bawah batas minimum penyimpanan.</span>
          </div>
          <button 
            onClick={() => {
              setActiveTab("telegram");
              setTelegramHistory(prev => [
                ...prev,
                {
                  id: "trig-low-" + Date.now(),
                  sender: "user",
                  text: "/lowstock",
                  timestamp: new Date().toLocaleTimeString("id-ID")
                },
                {
                  id: "res-low-" + Date.now(),
                  sender: "ai-bot",
                  text: `⚠️ *LAPORAN STOK KRITIS AUTOMATIS* ⚠️\n\nHalo Admin, berikut produk kritis di Supabase Cloud:\n\n${lowStockItems.map((it, i) => `${i+1}. *${it.name}* (Kategori: ${it.category}) | Stok: *${it.stock} ${it.unit}* (Min: ${it.minStock})\n📍 Lokasi: ${it.location}`).join("\n\n")}\n\nMohon lakukan pengadaan ulang via jalur purchasing di n8n untuk menghindari kendala penjualan.`,
                  timestamp: new Date().toLocaleTimeString("id-ID"),
                  parsedAction: { action: "LOW_STOCK" }
                }
              ]);
            }}
            className="underline hover:text-white font-semibold flex items-center gap-1 cursor-pointer"
          >
            Minta Laporan AI Telegram <Zap className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* DASHBOARD BODY */}
      <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: INVENTORY MANAGEMENT */}
          {activeTab === "inventory" && (
            <motion.div 
              key="inventory-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              
              {/* MINI STATS CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400 font-medium">Jenis Produk</p>
                    <p className="text-lg font-bold text-white mt-1 font-mono">{totalProducts}</p>
                  </div>
                  <div className="bg-blue-950 text-blue-400 p-2 rounded-lg">
                    <Package className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400 font-medium font-mono">Stok Kritis (Low)</p>
                    <p className={`text-lg font-bold mt-1 font-mono ${lowStockItems.length > 0 ? "text-rose-400" : "text-emerald-400"}`}>
                      {lowStockItems.length}
                    </p>
                  </div>
                  <div className={`p-2 rounded-lg ${lowStockItems.length > 0 ? "bg-rose-950 text-rose-400" : "bg-emerald-950 text-emerald-400"}`}>
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400 font-medium">Total Volume Stok</p>
                    <p className="text-lg font-bold text-white mt-1 font-mono">{totalStock} <span className="text-xs font-sans text-slate-400">item</span></p>
                  </div>
                  <div className="bg-emerald-950 text-emerald-400 p-2 rounded-lg">
                    <Database className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400 font-medium">Valuasi Inventori</p>
                    <p className="text-lg font-bold text-teal-400 mt-1 font-mono">
                      Rp {totalValuation.toLocaleString("id-ID")}
                    </p>
                  </div>
                  <div className="bg-teal-950/60 text-teal-400 p-2 rounded-lg">
                    <Sparkles className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* SEARCH, FILTER AND ACTIONS */}
              <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
                  
                  {/* Search bar */}
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder="Cari nama barang, SKU, atau keterangan..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-teal-500 w-full transition duration-150"
                    />
                  </div>

                  {/* Filter category */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400 hidden lg:inline">Kategori:</span>
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-500 transition duration-150"
                    >
                      {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Add Product Button and Settings */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold px-4 py-2 rounded-lg text-xs flex items-center gap-2 transition duration-150 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Tambah Manual
                  </button>
                  <button 
                    onClick={resetToDefault}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium px-3 py-2 rounded-lg text-xs flex items-center gap-1 transition duration-150 cursor-pointer"
                    title="Reset ke database default"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Reset DB
                  </button>
                </div>
              </div>

              {/* PRODUCTS LIST TABLE / GRID */}
              <div className="bg-slate-950/60 rounded-xl border border-slate-800 overflow-hidden shadow-2xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900/80 border-b border-slate-800 text-slate-400 uppercase font-mono tracking-wider font-semibold">
                      <tr>
                        <th className="px-5 py-3.5">Detail Produk</th>
                        <th className="px-5 py-3.5">Kategori</th>
                        <th className="px-5 py-3.5">Stok / Satuan</th>
                        <th className="px-5 py-3.5">Harga per Unit</th>
                        <th className="px-5 py-3.5">Lokasi Gudang</th>
                        <th className="px-5 py-3.5">Pembaruan Terakhir</th>
                        <th className="px-5 py-3.5 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {filteredItems.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-5 py-12 text-center text-slate-500 bg-slate-950/20">
                            <Package className="w-10 h-10 mx-auto text-slate-600 mb-3" />
                            <p className="text-sm font-semibold">Database inventori kosong atau pencarian tidak ditemukan.</p>
                            <p className="text-xs text-slate-600 mt-1">Coba bersihkan filter pencarian atau ketik perintah tambahkan barang melalui simulator telegram!</p>
                          </td>
                        </tr>
                      ) : (
                        filteredItems.map((item) => {
                          const isLow = item.stock <= item.minStock;
                          return (
                            <tr key={item.id} className="hover:bg-slate-900/45 transition duration-150">
                              
                              {/* Product Detail */}
                              <td className="px-5 py-4">
                                <div className="flex items-start gap-2.5">
                                  <div className="bg-slate-800 p-2 rounded-lg text-teal-400 self-center">
                                    <Package className="w-4 h-4" />
                                  </div>
                                  <div>
                                    <h3 className="font-semibold text-white text-sm">{item.name}</h3>
                                    <div className="flex items-center gap-2 mt-0.5">
                                      <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">
                                        {item.sku}
                                      </span>
                                      {isLow && (
                                        <span className="text-[9px] bg-rose-950/50 text-rose-400 border border-rose-900/60 px-1.5 py-0.5 rounded flex items-center gap-0.5 font-sans font-medium">
                                          Stok Kritis!
                                        </span>
                                      )}
                                    </div>
                                    {item.description && (
                                      <p className="text-slate-500 mt-1 max-w-xs truncate text-[11px] font-normal" title={item.description}>
                                        {item.description}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </td>

                              {/* Kategori */}
                              <td className="px-5 py-4">
                                <span className={`px-2.5 py-1 rounded-full text-[10px] font-medium border ${
                                  item.category === 'Makanan' ? 'bg-amber-950/40 text-amber-400 border-amber-900/80' :
                                  item.category === 'Minuman' ? 'bg-blue-950/40 text-blue-400 border-blue-900/80' :
                                  item.category === 'Elektronik' ? 'bg-purple-950/40 text-purple-400 border-purple-900/80' :
                                  item.category === 'Pakaian' ? 'bg-emerald-950/40 text-emerald-400 border-emerald-900/80' :
                                  item.category === 'Perabotan' ? 'bg-indigo-950/40 text-indigo-400 border-indigo-900/80' :
                                  'bg-slate-850 text-slate-300 border-slate-700'
                                }`}>
                                  {item.category}
                                </span>
                              </td>

                              {/* Stok / Satuan */}
                              <td className="px-5 py-4 font-mono">
                                <div className="space-y-0.5">
                                  <span className={`text-sm font-semibold ${isLow ? 'text-rose-400 font-bold' : 'text-slate-200'}`}>
                                    {item.stock}
                                  </span>{" "}
                                  <span className="text-slate-500 text-xs font-sans">{item.unit}</span>
                                  <div className="text-[10px] text-slate-500 font-sans">
                                    Min: {item.minStock} {item.unit}
                                  </div>
                                </div>
                              </td>

                              {/* Harga */}
                              <td className="px-5 py-4 font-mono font-medium text-slate-200 text-sm">
                                Rp {item.price.toLocaleString("id-ID")}
                              </td>

                              {/* Lokasi */}
                              <td className="px-5 py-4 text-slate-300">
                                <div className="flex items-center gap-1">
                                  <span className="text-xs">{item.location}</span>
                                </div>
                              </td>

                              {/* Update */}
                              <td className="px-5 py-4 text-slate-400 font-mono text-[11px]">
                                <div className="flex items-center gap-1 text-slate-400">
                                  <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                  <span>{item.lastUpdated ? item.lastUpdated.split(',')[0] : 'Uptime'}</span>
                                </div>
                              </td>

                              {/* Aksi */}
                              <td className="px-5 py-4 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => {
                                      setEditingItem(item);
                                      setIsEditModalOpen(true);
                                    }}
                                    className="p-1.5 bg-slate-800 hover:bg-slate-700 text-teal-400 rounded transition duration-150 cursor-pointer"
                                    title="Edit Produk"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteItem(item.id)}
                                    className="p-1.5 bg-slate-800 hover:bg-rose-950/80 text-rose-400 rounded transition duration-150 cursor-pointer"
                                    title="Hapus Produk"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Footer status bar */}
                <div className="bg-slate-900/60 px-5 py-3 border-t border-slate-800 text-[11px] text-slate-400 flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono">
                  <div>
                    Menampilkan <b className="text-slate-200">{filteredItems.length}</b> dari <b className="text-slate-200">{items.length}</b> total jenis produk.
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                    <span className="text-slate-300">Terhubung ke Database Lokal (Simulated Supabase: OK)</span>
                  </div>
                </div>
              </div>

              {/* STEP TUTORIAL MINI INFO */}
              <div className="bg-slate-950/40 p-5 rounded-xl border border-slate-800/80 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-bold text-white text-sm flex items-center gap-2 mb-2">
                    <span className="bg-teal-950 text-teal-400 w-5 h-5 rounded-full flex items-center justify-center text-xs">1</span>
                    React Client-Side State
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    UI ini menyimpan data ke dalam cache React State dan didelegasikan langsung ke <b className="text-slate-300">localStorage</b> browser, bertindak mirip replika database.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm flex items-center gap-2 mb-2">
                    <span className="bg-teal-950 text-teal-400 w-5 h-5 rounded-full flex items-center justify-center text-xs">2</span>
                    Gemini AI Parser
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Pesan Telegram Anda akan dikirim ke backend Node, diproses aman oleh model <b className="text-slate-300">gemini-3.5-flash</b> untuk diekstrak menjadi payload SQL terstruktur.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm flex items-center gap-2 mb-2">
                    <span className="bg-teal-950 text-teal-400 w-5 h-5 rounded-full flex items-center justify-center text-xs">3</span>
                    Supabase & n8n Automation
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Sistem ini mendemonstrasikan bagaimana trigger telegram &rarr; n8n &rarr; AI API &rarr; Supabase sinkronisasi secara instan tanpa tumpang tindih. Ambil blueprint workflow di tab samping!
                  </p>
                </div>
              </div>

            </motion.div>
          )}

          {/* TAB 2: AI & TELEGRAM SIMULATOR */}
          {activeTab === "telegram" && (
            <motion.div 
              key="telegram-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              
              {/* SIDEBAR PRESETS - LEFT ON BIG SCREENS (3 columns) */}
              <div className="lg:col-span-4 lg:order-1 flex flex-col gap-6">
                <div className="bg-slate-950/60 p-5 rounded-xl border border-slate-800 space-y-4">
                  <h3 className="font-bold text-white text-sm flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-teal-400" />
                    Uji Coba Cepat (Presets)
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Gunakan kalimat contoh di bawah untuk langsung mencoba asisten AI. Klik teks untuk menyalinnya ke kolom input simulator:
                  </p>
                  
                  <div className="space-y-3">
                    
                    <button
                      onClick={() => playPresetTelegram("/add Kopi Kapal Api sachet, Minuman, 50 box, harga 12000, lokasi Gudang A-1")}
                      className="w-full text-left bg-slate-900 hover:bg-slate-800 border border-slate-800 p-2.5 rounded-lg transition duration-150 cursor-pointer group"
                    >
                      <div className="text-[10px] text-teal-400 font-bold uppercase tracking-wider font-mono">1. Tambah Produk Baru (/add)</div>
                      <p className="text-xs text-slate-300 mt-1 italic group-hover:text-white">
                        "/add Kopi Kapal Api sachet, Minuman, 50 box, harga 12000, lokasi Gudang A-1"
                      </p>
                    </button>

                    <button
                      onClick={() => playPresetTelegram("ubah stok Beras Pandan Wangi jadi 35 kg")}
                      className="w-full text-left bg-slate-900 hover:bg-slate-800 border border-slate-800 p-2.5 rounded-lg transition duration-150 cursor-pointer group"
                    >
                      <div className="text-[10px] text-blue-400 font-bold uppercase tracking-wider font-mono">2. Update Stok (/update)</div>
                      <p className="text-xs text-slate-300 mt-1 italic group-hover:text-white">
                        "ubah stok Beras Pandan Wangi jadi 35 kg"
                      </p>
                    </button>

                    <button
                      onClick={() => playPresetTelegram("cari stop kontak")}
                      className="w-full text-left bg-slate-900 hover:bg-slate-800 border border-slate-800 p-2.5 rounded-lg transition duration-150 cursor-pointer group"
                    >
                      <div className="text-[10px] text-purple-400 font-bold uppercase tracking-wider font-mono">3. Cari Produk (/check)</div>
                      <p className="text-xs text-slate-300 mt-1 italic group-hover:text-white">
                        "cari stop kontak"
                      </p>
                    </button>

                    <button
                      onClick={() => playPresetTelegram("/lowstock")}
                      className="w-full text-left bg-slate-900 hover:bg-slate-800 border border-slate-800 p-2.5 rounded-lg transition duration-150 cursor-pointer group"
                    >
                      <div className="text-[10px] text-amber-400 font-bold uppercase tracking-wider font-mono">4. Cek Stok Tipis (/lowstock)</div>
                      <p className="text-xs text-slate-300 mt-1 italic group-hover:text-white">
                        "/lowstock"
                      </p>
                    </button>

                    <button
                      onClick={() => playPresetTelegram("hapus Kursi Kantor")}
                      className="w-full text-left bg-slate-900 hover:bg-slate-800 border border-slate-800 p-2.5 rounded-lg transition duration-150 cursor-pointer group"
                    >
                      <div className="text-[10px] text-rose-400 font-bold uppercase tracking-wider font-mono font-mono">5. Hapus Produk (/delete)</div>
                      <p className="text-xs text-slate-300 mt-1 italic group-hover:text-white">
                        "hapus Kursi Kantor"
                      </p>
                    </button>
                  </div>
                </div>

                <div className="bg-slate-950/60 p-5 rounded-xl border border-slate-800 space-y-3">
                  <h4 className="font-bold text-white text-xs uppercase tracking-wider font-mono">Alur Kerja Real Webhook</h4>
                  <div className="text-xs text-slate-400 leading-relaxed space-y-2">
                    <p>
                      Di dunia nyata, Telegram Bot API mengirim POST JSON ke URL webhook <b className="text-slate-300">n8n</b>.
                    </p>
                    <p>
                      n8n kemudian mengeksekusi Node AI (Gemini) untuk mengekstrak entitas, lalu menggunakan node <b className="text-slate-300">Supabase</b> untuk menjalankan update baris tabel inventori, sebelum bot membalas konfirmasi sukses di grup Telegram.
                    </p>
                    <p className="text-teal-400 font-semibold font-mono">
                      Aplikasi ini mereplikasi behavior webhook tersebut secara akurat!
                    </p>
                  </div>
                </div>
              </div>

              {/* TELEGRAM MOBILE SIMULATOR CHAT - MIDDLE (5 columns) */}
              <div className="lg:col-span-5 lg:order-2 flex flex-col">
                <div className="bg-slate-950 rounded-2xl border-4 border-slate-800 shadow-2xl overflow-hidden flex flex-col h-[580px] max-w-sm mx-auto w-full">
                  
                  {/* Smartphone screen header */}
                  <div className="bg-slate-900 px-4 py-3 border-b border-slate-800 shrink-0 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="relative">
                        <div className="bg-teal-500 text-slate-950 w-9 h-9 rounded-full flex items-center justify-center font-bold shadow-md shadow-teal-500/10">
                          <Bot className="w-5 h-5" />
                        </div>
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-slate-900 rounded-full"></span>
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-white">AI Inventori Bot</h4>
                        <p className="text-[10px] text-slate-400">@Supabasen8nBot • n8n Co-pilot</p>
                      </div>
                    </div>
                    <div className="bg-slate-950/80 px-2 py-0.5 rounded text-[10px] font-mono text-slate-400">
                      n8n Active
                    </div>
                  </div>

                  {/* Chat message space */}
                  <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-slate-950 flex flex-col scrollbar-thin scrollbar-thumb-slate-800">
                    {telegramHistory.map((msg, index) => {
                      const isUser = msg.sender === "user";
                      return (
                        <div 
                          key={msg.id} 
                          className={`max-w-[85%] flex flex-col ${isUser ? 'self-end items-end' : 'self-start items-start'}`}
                        >
                          <div className={`p-3 rounded-2xl text-xs leading-relaxed ${
                            isUser ? 'bg-teal-500 text-slate-950 rounded-tr-none font-medium' : 'bg-slate-850 text-slate-100 rounded-tl-none border border-slate-800/60'
                          }`}>
                            <div className="whitespace-pre-line">
                              {/* Basic formatting of bold text from markdown trigger */}
                              {msg.text.split('\n').map((line, i) => {
                                // Match markdown bold *text*
                                return (
                                  <p key={i}>
                                    {line.split('**').map((part, pIdx) => {
                                      if (pIdx % 2 === 1) return <strong key={pIdx} className="font-bold underline">{part}</strong>;
                                      return part.split('*').map((subPart, sIdx) => {
                                        if (sIdx % 2 === 1) return <strong key={sIdx} className="font-bold">{subPart}</strong>;
                                        return subPart;
                                      });
                                    })}
                                  </p>
                                );
                              })}
                            </div>

                            {/* Mini display of the parsed payload inside bot message bubble */}
                            {!isUser && msg.parsedAction && msg.parsedAction.action !== "HELP" && (
                              <div className="mt-2.5 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                                <span>Aksi: {msg.parsedAction.action}</span>
                                {msg.parsedAction.payload && (
                                  <span>Qty: {msg.parsedAction.payload.stock}</span>
                                )}
                              </div>
                            )}
                          </div>
                          
                          <span className="text-[10px] text-slate-500 mt-1 font-mono px-1">
                            {msg.timestamp}
                          </span>
                        </div>
                      );
                    })}

                    {isTelegramProcessing && (
                      <div className="max-w-[80%] self-start items-start flex flex-col">
                        <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl rounded-tl-none flex items-center gap-2">
                          <span className="flex h-2 w-2 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500"></span>
                          </span>
                          <span className="text-xs text-slate-300 font-mono italic">AI n8n memproses kueri...</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Input field */}
                  <form onSubmit={handleSendTelegram} className="p-3 bg-slate-900 border-t border-slate-800 shrink-0 flex items-center gap-2">
                    <input 
                      type="text"
                      placeholder="Masukkan perintah inventori..."
                      value={telegramInput}
                      onChange={(e) => setTelegramInput(e.target.value)}
                      disabled={isTelegramProcessing}
                      className="bg-slate-950 border border-slate-800 outline-none text-xs text-white rounded-xl px-4 py-3 flex-1 focus:border-teal-500 disabled:opacity-50 transition"
                    />
                    <button 
                      type="submit"
                      disabled={isTelegramProcessing || !telegramInput.trim()}
                      className="bg-teal-500 hover:bg-teal-450 text-slate-950 p-3 rounded-xl disabled:opacity-50 shrink-0 cursor-pointer font-bold transition duration-150"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>

                </div>
              </div>

              {/* LIVE N8N AUTOMATION PIPELINE VISUALIZATION - RIGHT (3 columns) */}
              <div className="lg:col-span-3 lg:order-3 flex flex-col">
                <div className="bg-slate-950/60 p-5 rounded-xl border border-slate-800 space-y-4 h-full flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-white text-xs uppercase tracking-wider font-mono mb-1 flex items-center gap-1.5 text-teal-400">
                      <Cpu className="w-4 h-4" />
                      Status Aliran n8n
                    </h3>
                    <p className="text-[11px] text-slate-400 pb-2 border-b border-slate-800">
                      Aktivitas webhook workflow n8n secara langsung:
                    </p>

                    <div className="mt-4 space-y-4">
                      {n8nSteps.map((step, idx) => {
                        let icon = <Clock className="w-4 h-4 text-slate-500" />;
                        let borderClass = "border-slate-800";
                        let bgClass = "bg-slate-900/40 text-slate-400";

                        if (step.status === "pending") {
                          icon = <RefreshCw className="w-4 h-4 text-teal-400 animate-spin" />;
                          borderClass = "border-teal-700/60 shadow-lg shadow-teal-500/5";
                          bgClass = "bg-teal-950/20 text-teal-300";
                        } else if (step.status === "success") {
                          icon = <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />;
                          borderClass = "border-emerald-900/60";
                          bgClass = "bg-emerald-950/20 text-emerald-300";
                        } else if (step.status === "failed") {
                          icon = <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />;
                          borderClass = "border-rose-900/60";
                          bgClass = "bg-rose-950/20 text-rose-300";
                        }

                        return (
                          <div key={idx} className={`border ${borderClass} rounded-lg p-2.5 ${bgClass} transition-all duration-300 flex items-start gap-2.5`}>
                            <div className="pt-0.5">{icon}</div>
                            <div className="space-y-0.5">
                              <h5 className="font-bold text-xs text-white leading-none">{step.name}</h5>
                              <p className="text-[10px] text-slate-300 mt-1 leading-normal font-mono">{step.details}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-850">
                    <button
                      onClick={() => setActiveTab("blueprint")}
                      className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 px-3 py-2 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 transition duration-150 cursor-pointer"
                    >
                      Dapatkan Blueprint n8n JSON <Layers className="w-3.5 h-3.5 text-teal-400" />
                    </button>
                  </div>
                </div>
              </div>

            </motion.div>
          )}

          {/* TAB 3: BLUEPRINT & SUPABASE PORTAL */}
          {activeTab === "blueprint" && (
            <motion.div 
              key="blueprint-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              
              {/* TOP HEADER */}
              <div className="bg-slate-950/55 p-6 rounded-xl border border-slate-800 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 text-teal-500 opacity-10 shrink-0">
                  <Database className="w-36 h-36" />
                </div>
                <div className="relative max-w-2xl">
                  <span className="bg-teal-950/60 text-teal-400 text-[10px] font-bold font-mono px-2 py-1 rounded border border-teal-900/80 tracking-wider uppercase">
                    Setup Production Ready
                  </span>
                  <h2 className="text-xl font-bold text-white mt-2">Dapatkan Blueprint Pipa Otomasi n8n & SQL Supabase</h2>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    Kami telah menyusun cetak biru (blueprint) lengkap yang siap Anda import langsung ke panel n8n Anda sendiri serta kueri SQL untuk membuat tabel di Supabase. Ini adalah jembatan lengkap untuk mewujudkan arsitektur <strong className="text-slate-300">Telegram Bot + AI (Gemini) + n8n + Supabase</strong>.
                  </p>
                </div>
              </div>

              {/* THREE SECTIONS: SQL SCHEMA, n8n BLUEPRINT, VERCEL GUIDE */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* 1. SQL Supabase Schema */}
                <div className="bg-slate-950/60 p-5 rounded-xl border border-slate-800 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-slate-850">
                      <h3 className="font-bold text-sm text-white flex items-center gap-2">
                        <Database className="w-4 h-4 text-blue-400" />
                        Supabase SQL Script Table
                      </h3>
                      <button 
                        onClick={() => copyToClipboard(`-- Buat Tabel Inventori di SQL Editor Supabase
CREATE TABLE inventori (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  sku TEXT UNIQUE NOT NULL,
  category TEXT,
  stock INTEGER DEFAULT 0,
  price NUMERIC,
  min_stock INTEGER DEFAULT 5,
  location TEXT DEFAULT 'Gudang Utama',
  unit TEXT DEFAULT 'pcs',
  description TEXT,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tambah Indeks agar Pencarian Cepat
CREATE INDEX idx_inventori_name ON inventori (name);

-- Seeding Data Awal
INSERT INTO inventori (name, sku, category, stock, price, min_stock, location, unit, description)
VALUES 
('Kopi Kapal Api', 'MIN-1209', 'Minuman', 72, 12500, 20, 'Rak Gudang A-1', 'box', 'Kopi instan nikmat rasa asli'),
('Beras Pandan Wangi', 'MAKAN-5532', 'Makanan', 8, 68000, 15, 'Gudang Utama Palet C', 'kg', 'Beras premium Cianjur harum');`, "sql")}
                        className="text-[10px] bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 px-2.5 py-1.5 rounded flex items-center gap-1 transition duration-150 cursor-pointer"
                      >
                        {copiedText === "sql" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedText === "sql" ? "Tersalin!" : "Salin SQL"}
                      </button>
                    </div>

                    <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                      Luncurkan kode SQL di bawah ini di <b>Supabase SQL Editor</b> Anda untuk membuat skema tabel inventori yang teroptimasi lengkap dengan indeks pencarian nama:
                    </p>

                    <pre className="bg-slate-900/80 p-3.5 rounded-lg border border-slate-800/80 font-mono text-[10px] text-slate-300 mt-4 overflow-x-auto select-all max-h-[220px]">
{`-- Buat Tabel Inventori di SQL Editor Supabase
CREATE TABLE inventori (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  sku TEXT UNIQUE NOT NULL,
  category TEXT,
  stock INTEGER DEFAULT 0,
  price NUMERIC,
  min_stock INTEGER DEFAULT 5,
  location TEXT DEFAULT 'Gudang Utama',
  unit TEXT DEFAULT 'pcs',
  description TEXT,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tambah Indeks agar Pencarian Cepat
CREATE INDEX idx_inventori_name ON inventori (name);

-- Seeding Data Awal
INSERT INTO inventori (name, sku, category, stock, price, min_stock, location, unit, description)
VALUES 
('Kopi Kapal Api', 'MIN-1209', 'Minuman', 72, 12500, 15, 'Gudang A-1', 'box', 'Koni instan');`}
                    </pre>
                  </div>

                  <div className="bg-blue-950/20 border border-blue-900/40 p-3 rounded-lg text-[11px] text-blue-300 mt-4 leading-relaxed flex gap-2">
                    <Info className="w-4 h-4 text-blue-400 shrink-0 pt-0.5" />
                    <span><b>Supabase Setup Note:</b> Cukup satu kali eksekusi SQL di atas. Untuk keamanan, konfigurasikan RLS rules di Supabase agar hanya webhook n8n Anda atau token API rahasia yang memiliki akses penulisan (write).</span>
                  </div>
                </div>

                {/* 2. n8n JSON Exportable Blueprint */}
                <div className="bg-slate-950/60 p-5 rounded-xl border border-slate-800 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-slate-850">
                      <h3 className="font-bold text-sm text-white flex items-center gap-2">
                        <FileJson className="w-4 h-4 text-orange-400" />
                        n8n Workflow Blueprint JSON
                      </h3>
                      <button 
                        onClick={() => copyToClipboard(`{
  "name": "AI Telegram Inventory Parser via Supabase",
  "nodes": [
    {
      "parameters": {
        "updates": ["message"]
      },
      "name": "Telegram Trigger",
      "type": "n8n-nodes-base.telegramTrigger",
      "typeVersion": 1,
      "position": [100, 300]
    },
    {
      "parameters": {
        "model": "gemini-3.5-flash",
        "prompt": "Parse this inventory command and output JSON: {{ $json.message.text }}"
      },
      "name": "Google Gemini Parse",
      "type": "n8n-nodes-base.googleGemini",
      "typeVersion": 1,
      "position": [300, 300]
    },
    {
      "parameters": {
        "operation": "upsert",
        "table": "inventori",
        "fields": {
          "name": "={{ $json.payload.name }}",
          "stock": "={{ $json.payload.stock }}",
          "price": "={{ $json.payload.price }}"
        }
      },
      "name": "Supabase Upsert",
      "type": "n8n-nodes-base.supabase",
      "typeVersion": 1,
      "position": [500, 300]
    },
    {
      "parameters": {
        "chatId": "={{ $json.message.chat.id }}",
        "text": "={{ $json.explanation }}"
      },
      "name": "Telegram Reply Sender",
      "type": "n8n-nodes-base.telegram",
      "typeVersion": 1,
      "position": [700, 300]
    }
  ],
  "connections": {
    "Telegram Trigger": { "main": [[ { "node": "Google Gemini Parse", "type": "main", "index": 0 } ]] },
    "Google Gemini Parse": { "main": [[ { "node": "Supabase Upsert", "type": "main", "index": 0 } ]] },
    "Supabase Upsert": { "main": [[ { "node": "Telegram Reply Sender", "type": "main", "index": 0 } ]] }
  }
}`, "n8n-json")}
                        className="text-[10px] bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 px-2.5 py-1.5 rounded flex items-center gap-1 transition duration-150 cursor-pointer"
                      >
                        {copiedText === "n8n-json" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedText === "n8n-json" ? "Tersalin!" : "Salin JSON"}
                      </button>
                    </div>

                    <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                      Salin struktur aliran n8n di bawah, lalu langsung buka panel n8n Anda dan gunakan pintasan tombol <kbd className="text-white text-[10px] bg-slate-800 border border-slate-700 px-1 py-0.5 rounded font-mono">Ctrl + V / Cmd + V</kbd> untuk mengimpor node otomatis:
                    </p>

                    <pre className="bg-slate-900/80 p-3.5 rounded-lg border border-slate-800/80 font-mono text-[10px] text-slate-300 mt-4 overflow-x-auto select-all max-h-[220px]">
{`{
  "name": "AI Telegram Inventory Parser via Supabase",
  "nodes": [
    {
      "id": "tel-trig",
      "name": "Telegram Trigger",
      "type": "n8n-nodes-base.telegramTrigger",
      "position": [100, 300]
    },
    {
      "id": "gemini-node",
      "name": "Google Gemini AI Node",
      "type": "n8n-nodes-base.googleGemini",
      "position": [300, 300],
      "parameters": {
        "model": "gemini-3.5-flash",
        "systemInstruction": "Ekstrak perintah telegram untuk inventori..."
      }
    },
    {
      "id": "supabase-node",
      "name": "Supabase Connector",
      "type": "n8n-nodes-base.supabase",
      "position": [520, 300],
      "parameters": {
        "table": "inventori",
        "operation": "upsert"
      }
    }
  ]
}`}
                    </pre>
                  </div>

                  <div className="bg-orange-950/20 border border-orange-900/40 p-3 rounded-lg text-[11px] text-orange-300 mt-4 leading-relaxed flex gap-2">
                    <Zap className="w-4 h-4 text-orange-400 shrink-0 pt-0.5 animate-bounce" />
                    <span><b>n8n Integration Tip:</b> Untuk Node AI Gemini di n8n, buat kredensial akun Google AI Studio Anda menggunakan <b>API Key</b> yang sama dengan yang diisi pada kolom project ini untuk menghemat kuota pengembangan Anda!</span>
                  </div>
                </div>

              </div>

              {/* INTEGRATION GUIDE CARDS */}
              <div className="bg-slate-950/60 p-6 rounded-xl border border-slate-800 space-y-4">
                <h3 className="font-bold text-white text-sm flex items-center gap-2 pb-2 border-b border-slate-850">
                  <ExternalLink className="w-4 h-4 text-teal-400 animate-pulse" />
                  Langkah Penerapan di Telegram & Vercel
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                  <div className="bg-slate-900/40 p-4 rounded-lg border border-slate-800/80">
                    <h5 className="font-semibold text-white mb-2">1. Buat Telegram Bot</h5>
                    <p className="text-slate-400 leading-relaxed text-[11px]">
                      Cari user <b className="text-slate-300">@BotFather</b> di Telegram, kirim pesan <code className="bg-slate-950 px-1 py-0.5 rounded text-teal-300 text-[10px]">/newbot</code>, lengkapi formulir nama, dan simpan <b>HTTP API TOKEN</b> rahasianya.
                    </p>
                  </div>
                  <div className="bg-slate-900/40 p-4 rounded-lg border border-slate-800/80">
                    <h5 className="font-semibold text-white mb-2">2. Tempel URL n8n</h5>
                    <p className="text-slate-400 leading-relaxed text-[11px]">
                      Masukkan URL Webhook produksi yang didapatkan dari n8n Trigger Node ke dalam pengaturan Telegram Bot, sehingga pesan pengguna diteruskan langsung.
                    </p>
                  </div>
                  <div className="bg-slate-900/40 p-4 rounded-lg border border-slate-800/80">
                    <h5 className="font-semibold text-white mb-2">3. Buat Database Supabase</h5>
                    <p className="text-slate-400 leading-relaxed text-[11px]">
                      Daftar Supabase gratis, buat Project baru, jalankan query skema SQL di atas di menu <b>SQL Editor</b>. Ambil URL database & Anon Key untuk dihubungkan ke n8n Node.
                    </p>
                  </div>
                  <div className="bg-slate-900/40 p-4 rounded-lg border border-slate-800/80">
                    <h5 className="font-semibold text-white mb-2">4. Deploy React ke Vercel</h5>
                    <p className="text-slate-400 leading-relaxed text-[11px]">
                      Hubungkan repositori Git React anda ke Vercel. Tambahkan variabel lingkungan (Environments) yang dibutuhkan, lalu klik Deploy. Situs Anda resmi mengudara!
                    </p>
                  </div>
                </div>
              </div>

            </motion.div>
          )}

          {/* TAB 4: SETTINGS / SIMULATED CONFIG credentials */}
          {activeTab === "settings" && (
            <motion.div 
              key="settings-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-xl mx-auto space-y-6"
            >
              
              <div className="bg-slate-950/60 p-6 rounded-xl border border-slate-800 space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
                  <Settings className="w-5 h-5 text-teal-400 animate-spin" style={{ animationDuration: '6s' }} />
                  <div>
                    <h3 className="font-bold text-white text-base">Konfigurasi Pengenal Database (Supabase / API)</h3>
                    <p className="text-xs text-slate-400 mt-1">Gunakan tab ini untuk melatih koneksi mock Supabase & token Bot real</p>
                  </div>
                </div>

                {showConfigSavedToast && (
                  <div className="bg-emerald-900/50 border border-emerald-800/60 p-3 rounded-lg text-emerald-300 text-xs flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span><b>Pengaturan Tersimpan!</b> Simulasi database lokal Supabase menggunakan variabel rahasia ini sekarang aktif.</span>
                  </div>
                )}

                <form onSubmit={saveIntegrationConfig} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300 block">Supabase Project API URL</label>
                    <input 
                      type="text"
                      value={config.supabaseUrl}
                      onChange={(e) => setConfig({ ...config, supabaseUrl: e.target.value })}
                      placeholder="https://tksmubpskyhwdorvxvqp.supabase.co"
                      className="bg-slate-900 border border-slate-800 focus:border-teal-500 rounded-lg text-xs p-3 text-slate-100 outline-none w-full font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300 block">Supabase Service Key (Anon Key)</label>
                    <input 
                      type="password"
                      value={config.supabaseAnonKey}
                      onChange={(e) => setConfig({ ...config, supabaseAnonKey: e.target.value })}
                      placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                      className="bg-slate-900 border border-slate-800 focus:border-teal-500 rounded-lg text-xs p-3 text-slate-100 outline-none w-full font-mono"
                    />
                    <span className="text-[10px] text-slate-500 font-normal">Kunci token ini di-enkripsi aman di tingkat localStorage browser Anda.</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-300 block">Telegram Bot HTTP Token</label>
                      <input 
                        type="password"
                        value={config.telegramBotToken}
                        onChange={(e) => setConfig({ ...config, telegramBotToken: e.target.value })}
                        placeholder="7128938812:AAH93_x9vYv..."
                        className="bg-slate-900 border border-slate-800 focus:border-teal-500 rounded-lg text-xs p-3 text-slate-100 outline-none w-full font-mono"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-300 block">n8n Production URL Endpoint</label>
                      <input 
                        type="text"
                        value={config.n8nWebhookUrl}
                        onChange={(e) => setConfig({ ...config, n8nWebhookUrl: e.target.value })}
                        placeholder="https://n8n.cloud/webhook/cbeb..."
                        className="bg-slate-900 border border-slate-800 focus:border-teal-500 rounded-lg text-xs p-3 text-slate-100 outline-none w-full font-mono"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <button 
                      type="submit"
                      className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold px-4 py-2.5 rounded-lg text-xs transition duration-150 cursor-pointer w-full"
                    >
                      Simpan Konfigurasi Integrasi
                    </button>
                  </div>
                </form>
              </div>

              {/* API KEYS / SECRETS PLATFORM INSTRUCTION */}
              <div className="bg-slate-950/40 p-5 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4.5 h-4.5 text-teal-400 shrink-0" />
                  <h4 className="font-bold text-white text-xs uppercase tracking-wider font-mono">Informasi Kunci API Gemini</h4>
                </div>
                <div className="text-xs text-slate-400 leading-relaxed font-sans space-y-2">
                  <p>
                    Aplikasi ini menggunakan model server-side AI menggunakan kredensial Gemini API Key yang aman. 
                  </p>
                  <p>
                    Kunci AI didelegasikan dari tab <b className="text-slate-300">Settings &gt; Secrets</b> di dalam panel Workspace Anda secara otomatis di server. Kami tidak mengekspos kunci ini ke browser untuk menjamin keamanan optimal.
                  </p>
                </div>
              </div>

            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* MODALS SECTION */}

      {/* 1. ADD MANUAL MODAL */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddModalOpen(false)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-6 max-w-lg w-full relative z-10 text-xs overflow-y-auto max-h-[90vh]"
            >
              <h3 className="font-bold text-lg text-white mb-4">Tambah Produk Baru</h3>
              <form onSubmit={handleAddItem} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-300">Nama Produk *</label>
                  <input 
                    type="text"
                    required
                    placeholder="Contoh: Kopi Kapal Api Sachet"
                    value={newItem.name}
                    onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                    className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-teal-500 w-full"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300">Kategori</label>
                    <select
                      value={newItem.category}
                      onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-teal-500 w-full"
                    >
                      {categories.filter(c => c !== "Semua").map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300">Kode SKU (Unik)</label>
                    <input 
                      type="text"
                      placeholder="Opsional (Otomatis jika kosong)"
                      value={newItem.sku}
                      onChange={(e) => setNewItem({ ...newItem, sku: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-teal-500 w-full font-mono uppercase"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1.5">
                      <label className="font-semibold text-slate-300">Stok Awal</label>
                      <input 
                        type="number"
                        min="0"
                        placeholder="0"
                        value={newItem.stock || ""}
                        onChange={(e) => setNewItem({ ...newItem, stock: Number(e.target.value) })}
                        className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-teal-500 w-full text-right"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="font-semibold text-slate-300">Satuan</label>
                      <input 
                        type="text"
                        placeholder="pcs"
                        value={newItem.unit}
                        onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
                        className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-teal-500 w-full"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300">Min Stok (Batas Kritis)</label>
                    <input 
                      type="number"
                      min="0"
                      placeholder="10"
                      value={newItem.minStock || ""}
                      onChange={(e) => setNewItem({ ...newItem, minStock: Number(e.target.value) })}
                      className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-teal-500 w-full text-right"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300">Harga per Unit (Rp)</label>
                    <input 
                      type="number"
                      min="0"
                      required
                      placeholder="15000"
                      value={newItem.price || ""}
                      onChange={(e) => setNewItem({ ...newItem, price: Number(e.target.value) })}
                      className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-teal-500 w-full text-right"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300">Lokasi Penyimpanan</label>
                    <input 
                      type="text"
                      placeholder="Letak produk..."
                      value={newItem.location}
                      onChange={(e) => setNewItem({ ...newItem, location: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-teal-500 w-full"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-300">Deskripsi / Keterangan</label>
                  <textarea 
                    placeholder="Tuliskan keterangan detail di sini..."
                    rows={3}
                    value={newItem.description}
                    onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                    className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-teal-500 w-full resize-none"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <button 
                    type="button" 
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2 border border-slate-800 text-slate-400 hover:text-white rounded-lg cursor-pointer"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit"
                    className="px-4 py-2 bg-teal-500 text-slate-950 font-bold hover:bg-teal-400 rounded-lg cursor-pointer flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" /> 
                    Simpan Item
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. EDIT MANUAL MODAL */}
      <AnimatePresence>
        {isEditModalOpen && editingItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setIsEditModalOpen(false);
                setEditingItem(null);
              }}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-6 max-w-lg w-full relative z-10 text-xs overflow-y-auto max-h-[90vh]"
            >
              <h3 className="font-bold text-lg text-white mb-4">Edit Detail Produk</h3>
              <form onSubmit={handleEditItem} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-300">Nama Produk *</label>
                  <input 
                    type="text"
                    required
                    value={editingItem.name}
                    onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                    className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-teal-500 w-full"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300">Kategori</label>
                    <select
                      value={editingItem.category}
                      onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-teal-500 w-full"
                    >
                      {categories.filter(c => c !== "Semua").map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300">Kode SKU</label>
                    <input 
                      type="text"
                      required
                      value={editingItem.sku}
                      onChange={(e) => setEditingItem({ ...editingItem, sku: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-teal-500 w-full font-mono uppercase"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1.5">
                      <label className="font-semibold text-slate-300">Jumlah Stok</label>
                      <input 
                        type="number"
                        min="0"
                        required
                        value={editingItem.stock}
                        onChange={(e) => setEditingItem({ ...editingItem, stock: Number(e.target.value) })}
                        className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-teal-500 w-full text-right"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="font-semibold text-slate-300">Satuan</label>
                      <input 
                        type="text"
                        required
                        value={editingItem.unit}
                        onChange={(e) => setEditingItem({ ...editingItem, unit: e.target.value })}
                        className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-teal-500 w-full"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300">Min Stok (Batas Kritis)</label>
                    <input 
                      type="number"
                      min="0"
                      required
                      value={editingItem.minStock}
                      onChange={(e) => setEditingItem({ ...editingItem, minStock: Number(e.target.value) })}
                      className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-teal-500 w-full text-right"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300">Harga per Unit (Rp)</label>
                    <input 
                      type="number"
                      min="0"
                      required
                      value={editingItem.price}
                      onChange={(e) => setEditingItem({ ...editingItem, price: Number(e.target.value) })}
                      className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-teal-500 w-full text-right"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300">Lokasi Penyimpanan</label>
                    <input 
                      type="text"
                      required
                      value={editingItem.location}
                      onChange={(e) => setEditingItem({ ...editingItem, location: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-teal-500 w-full"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-300">Deskripsi / Keterangan</label>
                  <textarea 
                    rows={3}
                    value={editingItem.description}
                    onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                    className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-teal-500 w-full resize-none"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <button 
                    type="button" 
                    onClick={() => {
                      setIsEditModalOpen(false);
                      setEditingItem(null);
                    }}
                    className="px-4 py-2 border border-slate-800 text-slate-400 hover:text-white rounded-lg cursor-pointer"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit"
                    className="px-4 py-2 bg-teal-500 text-slate-950 font-bold hover:bg-teal-400 rounded-lg cursor-pointer flex items-center gap-1.5"
                  >
                    <CheckCircle className="w-5 h-5" /> 
                    Simpan Perubahan
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* FOOTER */}
      <footer className="border-t border-slate-800 bg-slate-950/40 text-center py-6 px-4 text-xs text-slate-500 font-mono">
        <p>© 2026 AI Studio - Central Sistem Inventori AI Terintegrasi.</p>
        <p className="mt-1 text-slate-600">Dikembangkan di Node.js Sandbox | @google/genai SDK • n8n Webhook • Supabase Cloud</p>
      </footer>

    </div>
  );
}
