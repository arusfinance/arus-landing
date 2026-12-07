export type Lang = "en" | "id";

export const langOf = (path: string): Lang => (path === "/id" || path.startsWith("/id/") ? "id" : "en");
export const pathOf = (lang: Lang) => (lang === "id" ? "/id" : "/");

const en = {
  meta: {
    title: "ARUS",
    description: "ARUS lets merchants accept crypto asset transactions and receive local currency. Assets are sold at licensed exchanges, rupiah goes to the merchant's account. ARUS does not hold funds.",
  },
  nav: {
    home: "ARUS home",
    language: "Language",
    products: "Products",
    how: "How it works",
    useCases: "Merchants",
    compliance: "Compliance",
    demo: "Coba demo",
    book: "Book a demo",
  },
  hero: {
    title: "Accept crypto asset transactions. Merchants get local currency.",
    body: "Customers transact with crypto assets by QR or invoice link. The assets are sold at a licensed exchange, then rupiah lands in the merchant's bank account. ARUS never holds funds.",
  },
  products: {
    title: "Our products",
    sub: "One integration, from your customer's crypto assets to rupiah in your account.",
    items: [
      { title: "Accept", body: "A QR at the counter, or an invoice link for online stores and invoices." },
      { title: "Convert", body: "Assets are sold at a licensed exchange, at a rate locked before the customer confirms." },
      { title: "Settlement", body: "Rupiah lands in the merchant's bank account, instantly, per invoice." },
    ],
  },
  how: {
    title: "Crypto as a transaction tool, not a payment.",
    body: "The customer's crypto assets never reach the merchant. They are sold at a licensed exchange, and the merchant receives rupiah.",
    steps: ["Customer sends crypto", "Licensed exchange", "Rupiah to merchant"],
  },
  uses: {
    title: "For merchants.",
    sub: "Customers transact with crypto assets. You receive rupiah.",
    items: [
      { title: "Online stores", body: "An invoice link at checkout." },
      { title: "B2B invoices", body: "High-value invoices to business partners." },
      { title: "Hotels and villas", body: "Travelers transact with crypto assets, the merchant receives rupiah." },
      { title: "Tokenized asset issuance", body: "Primary market: investors transact with crypto assets, the issuer receives rupiah." },
    ],
  },
  why: {
    title: "Why ARUS.",
    items: [
      { title: "No price risk", body: "The merchant only receives rupiah, at a locked rate." },
      { title: "Rupiah, instantly", body: "Per invoice, without waiting for bank cut-off times." },
      { title: "One integration", body: "QR, invoice links and an API." },
    ],
  },
  compliance: {
    title: "Built on licensed partners.",
    sub: "Regulated steps stay with the licensed institutions that run them.",
    items: [
      { title: "Licensed exchanges", body: "Crypto is sold only at licensed exchanges." },
      { title: "KYC and KYB", body: "Every merchant is verified (KYB) by our licensed partners before the first transaction." },
      { title: "No funds held", body: "ARUS is the software between partners. It never holds customer funds." },
    ],
    stamp: { ring: "LICENSED PARTNERS · KYC · RUPIAH OUT · ", top: "NO FUNDS", bottom: "HELD" },
  },
  cta: {
    title: "ARUS is piloting with partners.",
    sub: "Tell us about your business and transaction volume.",
  },
  footer: {
    disclaimer: "ARUS is not a bank, payment service provider or digital asset trader. Regulated services are provided by our licensed partners.",
  },
};

export type Copy = typeof en;

const id: Copy = {
  meta: {
    title: "ARUS",
    description: "ARUS membantu merchant menerima transaksi aset kripto dan menerima mata uang lokal. Aset dijual di pedagang aset kripto berizin, rupiah masuk ke rekening merchant. ARUS tidak pernah memegang dana.",
  },
  nav: {
    home: "Beranda ARUS",
    language: "Bahasa",
    products: "Produk",
    how: "Cara kerja",
    useCases: "Merchant",
    compliance: "Kepatuhan",
    demo: "Coba demo",
    book: "Minta demo",
  },
  hero: {
    title: "Terima transaksi aset kripto. Merchant terima rupiah.",
    body: "Pelanggan bertransaksi dengan aset kripto lewat QR atau link tagihan. Aset dijual di pedagang aset kripto berizin, lalu rupiah masuk ke rekening merchant. ARUS tidak pernah memegang dana.",
  },
  products: {
    title: "Produk kami",
    sub: "Satu integrasi, dari aset kripto pelanggan hingga rupiah di rekening merchant.",
    items: [
      { title: "Terima", body: "QR di kasir, atau link tagihan untuk toko online dan invoice." },
      { title: "Konversi", body: "Aset dijual di pedagang aset kripto berizin, kurs terkunci sebelum pelanggan konfirmasi." },
      { title: "Settlement", body: "Rupiah masuk ke rekening merchant, instan per tagihan." },
    ],
  },
  how: {
    title: "Kripto sebagai alat transaksi, bukan alat pembayaran.",
    body: "Aset kripto pelanggan tidak pernah sampai ke merchant. Aset dijual di pedagang aset kripto berizin, dan merchant menerima rupiah.",
    steps: ["Pelanggan kirim aset kripto", "Pedagang berizin", "Rupiah ke merchant"],
  },
  uses: {
    title: "Untuk merchant.",
    sub: "Pelanggan bertransaksi dengan aset kripto. Anda menerima rupiah.",
    items: [
      { title: "Toko online", body: "Link tagihan di halaman checkout." },
      { title: "Invoice B2B", body: "Tagihan bernilai besar ke mitra bisnis." },
      { title: "Hotel dan villa", body: "Wisatawan bertransaksi dengan aset kripto, merchant terima rupiah." },
      { title: "Penerbitan aset tokenisasi", body: "Primary market: investor bertransaksi dengan aset kripto, penerbit terima rupiah." },
    ],
  },
  why: {
    title: "Mengapa ARUS.",
    items: [
      { title: "Tanpa risiko harga", body: "Merchant hanya menerima rupiah, dengan kurs terkunci." },
      { title: "Rupiah masuk instan", body: "Per tagihan, tanpa menunggu jam tutup bank." },
      { title: "Satu integrasi", body: "QR, link tagihan, dan API." },
    ],
  },
  compliance: {
    title: "Dibangun di atas mitra berizin.",
    sub: "Langkah yang diatur regulasi tetap di lembaga berizin.",
    items: [
      { title: "Pedagang aset kripto berizin", body: "Kripto hanya dijual di pedagang aset kripto berizin." },
      { title: "KYC dan KYB", body: "Setiap merchant diverifikasi (KYB) oleh mitra berizin kami sebelum transaksi pertama." },
      { title: "Tidak memegang dana", body: "ARUS adalah perangkat lunak di antara mitra. ARUS tidak pernah memegang dana nasabah." },
    ],
    stamp: { ring: "MITRA BERIZIN · KYC · CAIR RUPIAH · ", top: "TAK PEGANG", bottom: "DANA" },
  },
  cta: {
    title: "ARUS sedang uji coba bersama mitra.",
    sub: "Ceritakan bisnis dan volume transaksi Anda.",
  },
  footer: {
    disclaimer: "ARUS bukan bank, penyedia jasa pembayaran, maupun pedagang aset kripto. Layanan yang diatur regulasi disediakan oleh mitra berizin kami.",
  },
};

export const copy: Record<Lang, Copy> = { en, id };
