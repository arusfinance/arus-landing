export type Lang = "en" | "id";

export const langOf = (path: string): Lang => (path === "/id" || path.startsWith("/id/") ? "id" : "en");
export const pathOf = (lang: Lang) => (lang === "id" ? "/id" : "/");

const en = {
  meta: {
    title: "ARUS",
    description: "ARUS connects licensed exchanges and payment providers so crypto assets become local currency in any bank account or e-wallet. ARUS does not hold funds.",
  },
  nav: {
    home: "ARUS home",
    language: "Language",
    products: "Products",
    how: "How it works",
    useCases: "Use cases",
    compliance: "Compliance",
    demo: "Coba demo",
    book: "Book a demo",
  },
  hero: {
    title: "Transact with crypto assets. Pay out in local currency.",
    body: "A licensed exchange sells your crypto. A licensed payment provider pays out rupiah. ARUS connects them and never holds funds.",
  },
  products: {
    title: "Our products",
    sub: "One integration, from crypto asset to bank account.",
    soon: "Coming soon",
    items: [
      { title: "Convert", body: "Sell crypto assets such as USDT for rupiah at licensed exchanges, at a rate you see before you confirm." },
      { title: "Payout", body: "Licensed payment providers deliver rupiah or local currency to bank accounts and e-wallets, one recipient or thousands in a batch." },
      { title: "Route", body: "ARUS compares quotes from partner exchanges and corridors." },
    ],
  },
  how: {
    title: "Crypto as a transaction tool, not a payment.",
    body: "Your crypto assets never reach the recipient. They are sold at a licensed exchange, and only local currency moves on.",
    steps: ["Crypto assets", "Licensed exchange", "Local currency"],
  },
  map: {
    title: "Across borders, without prefunding.",
    sub: "The same payout to the same recipient. One way needs capital waiting abroad. The other does not.",
    illustrative: "Illustrative",
    bank: {
      label: "Bank rails today",
      title: "Capital waits in every country.",
      body: "Providers park money in each destination to pay out instantly, then settle what partners owe each other by bank wire, once or twice a week.",
      legend: ["Jakarta, hub in this example", "Partner country", "Local currency parked in advance to pay recipients", "Debt between partners, settled by weekly wire"],
    },
    arus: {
      label: "With ARUS",
      title: "Sold on arrival, paid out locally.",
      body: "Through licensed partners, USDT crosses the border in minutes, is sold on arrival and paid out in local currency. No capital parked abroad.",
      legend: ["Jakarta, hub in this example", "Partner country", "USDT in transit, minutes not days", "Sold at a licensed exchange, paid out in local currency"],
    },
  },
  uses: {
    title: "Built for money that has to cross borders.",
    sub: "From a single transfer to high-volume flows.",
    items: [
      { title: "Cross-border transfers", body: "Money arrives in the recipient's local currency." },
      { title: "B2B payments", body: "Pay suppliers in rupiah, funded by selling crypto at a licensed exchange." },
      { title: "Bulk disbursement", body: "Pay many recipients at once, in one batch." },
      { title: "Treasury rebalancing", body: "Top up overseas accounts when you need to, not weekly." },
    ],
  },
  why: {
    title: "Why ARUS.",
    items: [
      { title: "No prefunding", body: "No capital parked in the destination country waiting for transfers." },
      { title: "Minutes, any day", body: "Transfers do not wait for bank cut-off times or weekends." },
      { title: "One total cost", body: "Rate and fees shown as one number before you transact." },
    ],
  },
  compliance: {
    title: "Built on licensed partners.",
    sub: "Regulated steps stay with the licensed institutions that run them.",
    items: [
      { title: "Licensed exchanges", body: "Crypto is sold only at licensed exchanges." },
      { title: "KYC and KYB", body: "Every customer is verified by our licensed partners before the first transaction." },
      { title: "No funds held", body: "ARUS is the software between partners. It never holds customer funds." },
    ],
    stamp: { ring: "LICENSED PARTNERS · KYC · RUPIAH OUT · ", top: "NO FUNDS", bottom: "HELD" },
  },
  cta: {
    title: "ARUS is piloting with partners.",
    sub: "Tell us your corridor and volume.",
  },
  footer: {
    disclaimer: "ARUS is not a bank, payment service provider or digital asset trader. Regulated services are provided by our licensed partners.",
  },
};

export type Copy = typeof en;

const id: Copy = {
  meta: {
    title: "ARUS",
    description: "ARUS menghubungkan pedagang aset kripto berizin dan penyedia jasa pembayaran agar aset kripto menjadi mata uang lokal di rekening bank atau dompet elektronik. ARUS tidak pernah memegang dana.",
  },
  nav: {
    home: "Beranda ARUS",
    language: "Bahasa",
    products: "Produk",
    how: "Cara kerja",
    useCases: "Kegunaan",
    compliance: "Kepatuhan",
    demo: "Coba demo",
    book: "Minta demo",
  },
  hero: {
    title: "Bertransaksi dengan aset kripto. Cair dalam mata uang lokal.",
    body: "Pedagang aset kripto berizin menjual kripto Anda. Penyedia jasa pembayaran berizin mencairkan rupiah. ARUS menghubungkan keduanya dan tidak pernah memegang dana.",
  },
  products: {
    title: "Produk kami",
    sub: "Satu integrasi, dari aset kripto hingga rekening bank.",
    soon: "Segera hadir",
    items: [
      { title: "Konversi", body: "Jual aset kripto seperti USDT ke rupiah di pedagang aset kripto berizin, dengan kurs yang Anda lihat sebelum konfirmasi." },
      { title: "Pencairan", body: "Penyedia jasa pembayaran berizin mengirim rupiah atau mata uang lokal ke rekening bank dan dompet elektronik, ke satu penerima atau ribuan sekaligus." },
      { title: "Rute", body: "ARUS membandingkan penawaran harga dari pedagang aset kripto mitra dan koridor." },
    ],
  },
  how: {
    title: "Kripto sebagai alat transaksi, bukan alat pembayaran.",
    body: "Aset kripto Anda tidak pernah sampai ke penerima. Aset dijual di pedagang aset kripto berizin, dan hanya mata uang lokal yang diteruskan.",
    steps: ["Aset kripto", "Pedagang berizin", "Mata uang lokal"],
  },
  map: {
    title: "Lintas negara, tanpa dana mengendap.",
    sub: "Pencairan yang sama ke penerima yang sama. Satu cara butuh modal yang menunggu di luar negeri. Cara lainnya tidak.",
    illustrative: "Ilustrasi",
    bank: {
      label: "Jalur bank kini",
      title: "Modal menunggu di setiap negara.",
      body: "Penyedia menyimpan dana di tiap negara tujuan agar bisa langsung mencairkan, lalu melunasi utang antarmitra lewat transfer bank, sekali atau dua kali seminggu.",
      legend: ["Jakarta, hub dalam contoh ini", "Negara mitra", "Mata uang lokal disimpan di muka untuk membayar penerima", "Utang antarmitra, dilunasi lewat transfer mingguan"],
    },
    arus: {
      label: "Dengan ARUS",
      title: "Dijual saat tiba, dicairkan lokal.",
      body: "Melalui mitra berizin, USDT melintasi batas negara dalam hitungan menit, dijual saat tiba, lalu dicairkan dalam mata uang lokal. Tanpa modal mengendap di luar negeri.",
      legend: ["Jakarta, hub dalam contoh ini", "Negara mitra", "USDT dalam perjalanan, hitungan menit, bukan hari", "Dijual di pedagang aset kripto berizin, dicairkan dalam mata uang lokal"],
    },
  },
  uses: {
    title: "Dibangun untuk dana yang melintasi batas negara.",
    sub: "Dari satu transfer hingga arus bervolume tinggi.",
    items: [
      { title: "Transfer lintas negara", body: "Dana tiba dalam mata uang lokal penerima." },
      { title: "Pembayaran B2B", body: "Bayar pemasok dalam rupiah, didanai dari penjualan kripto di pedagang aset kripto berizin." },
      { title: "Penyaluran massal", body: "Bayar banyak penerima sekaligus, dalam satu kali proses." },
      { title: "Penyeimbangan kas", body: "Isi ulang rekening di luar negeri saat dibutuhkan, bukan tiap minggu." },
    ],
  },
  why: {
    title: "Mengapa ARUS.",
    items: [
      { title: "Tanpa dana mengendap", body: "Tidak ada modal yang diparkir di negara tujuan menunggu transfer." },
      { title: "Menit, setiap hari", body: "Transfer tidak menunggu jam tutup bank atau akhir pekan." },
      { title: "Satu total biaya", body: "Kurs dan biaya tampil sebagai satu angka sebelum Anda bertransaksi." },
    ],
  },
  compliance: {
    title: "Dibangun di atas mitra berizin.",
    sub: "Langkah yang diatur regulasi tetap di lembaga berizin.",
    items: [
      { title: "Pedagang aset kripto berizin", body: "Kripto hanya dijual di pedagang aset kripto berizin." },
      { title: "KYC dan KYB", body: "Setiap nasabah diverifikasi oleh mitra berizin kami sebelum transaksi pertama." },
      { title: "Tidak memegang dana", body: "ARUS adalah perangkat lunak di antara mitra. ARUS tidak pernah memegang dana nasabah." },
    ],
    stamp: { ring: "MITRA BERIZIN · KYC · CAIR RUPIAH · ", top: "TAK PEGANG", bottom: "DANA" },
  },
  cta: {
    title: "ARUS sedang uji coba bersama mitra.",
    sub: "Ceritakan koridor dan volume Anda.",
  },
  footer: {
    disclaimer: "ARUS bukan bank, penyedia jasa pembayaran, maupun pedagang aset kripto. Layanan yang diatur regulasi disediakan oleh mitra berizin kami.",
  },
};

export const copy: Record<Lang, Copy> = { en, id };
