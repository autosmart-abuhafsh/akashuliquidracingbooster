export type Language = 'id' | 'en';

export interface Translations {
  nav: {
    home: string;
    products: string;
    about: string;
    agency: string;
    register: string;
    orderWa: string;
    admin: string;
    adminOpen: string;
    menuOpen: string;
    menuClose: string;
    lightMode: string;
    darkMode: string;
  };
  splash: {
    loadingText: string;
    subtext: string;
  };
  hero: {
    eyebrowPrefix: string;
    description: string;
    benefits: string[];
    highlightLine: string;
    ctaConsult: string;
    ctaProducts: string;
    ctaAgency: string;
    viewDetail: string;
    statTestNo: string;
    statTrackRecord: string;
    statTrackRecordVal: string;
    statSizes: string;
    statSizesVal: string;
  };
  category: {
    eyebrow: string;
    title: string;
    subtitle: string;
    gasolineKicker: string;
    gasolineDesc: string;
    gasolineCta: string;
    dieselKicker: string;
    dieselDesc: string;
    dieselCta: string;
    gasolinePoints: string[];
    dieselPoints: string[];
  };
  slider: {
    eyebrow: string;
    title: string;
    hint: string;
    all: string;
    allShort: string;
    bensin: string;
    bensinShort: string;
    diesel: string;
    dieselShort: string;
    unitPrice: string;
    discount: string;
    detailBtn: string;
    orderBtn: string;
    showingPrefix: string;
    showingOf: string;
    disclaimerShort: string;
    prevAria: string;
    nextAria: string;
  };
  why: {
    eyebrow: string;
    title: string;
    subtitle: string;
    statStart: string;
    statStandard: string;
    statLab: string;
    partnerLink: string;
  };
  lab: {
    eyebrow: string;
    description: string;
    docTitle: string;
    docDesc: string;
    docCta: string;
    chartKicker: string;
    chartTitle: string;
    chartDesc: string;
    chartNote: string;
  };
  video: {
    eyebrow: string;
    title: string;
    subtitle: string;
    playBtn: string;
    playSub: string;
    openYt: string;
    step1Title: string;
    step1Val: string;
    step1Desc: string;
    step2Title: string;
    step2Val: string;
    step2Desc: string;
    step3Title: string;
    step3Val: string;
    step3Desc: string;
    calcTitle: string;
    calcDesc: string;
    modeMotor: string;
    modeCar: string;
    modeDiesel: string;
    litersLabel: string;
    outputLabel: string;
    recommended: string;
    viewPack: string;
  };
  shipping: {
    eyebrow: string;
    title: string;
    subtitle: string;
    gasCardTitle: string;
    dieselCardTitle: string;
  };
  agency: {
    eyebrow: string;
    title: string;
    subTitle: string;
    description: string;
    points: string[];
    ctaRegister: string;
    ctaAsk: string;
    formTitle: string;
    formDesc: string;
    nameLabel: string;
    waLabel: string;
    cityLabel: string;
    provinceLabel: string;
    jobLabel: string;
    notesLabel: string;
    submitBtn: string;
    directAdmin: string;
    successTitle: string;
    successDesc: string;
    sendWaBtn: string;
    copyBtn: string;
    copiedBtn: string;
    editBtn: string;
    syncSent: string;
    syncQueued: string;
  };
  footer: {
    navTitle: string;
    contactTitle: string;
    description: string;
    chatBtn: string;
    infoNote: string;
    adminLink: string;
  };
  modal: {
    close: string;
    packLabel: string;
    savePrefix: string;
    qtyLabel: string;
    subtotalLabel: string;
    orderNowTab: string;
    directOrderBtn: string;
    waOrderBtn: string;
    connectedPrefix: string;
    select9Btn: string;
    tabBenefits: string;
    tabUsage: string;
    tabCompat: string;
    tabShipping: string;
    extraAdvantages: string;
    doseCol: string;
    fuelCol: string;
    fuelLineTitle: string;
    compatCarsTitle: string;
    compatMore: string;
    usageScopeTitle: string;
    orderFormTitle: string;
    orderFormDesc: string;
    custName: string;
    custWa: string;
    custCity: string;
    custAddr: string;
    payMethod: string;
    custNotes: string;
    submitOrderBtn: string;
    submittingBtn: string;
    orderSuccessTitle: string;
    orderIdLabel: string;
    orderWaConfirm: string;
    newOrderBtn: string;
  };
  floating: {
    ariaPrefix: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  id: {
    nav: {
      home: 'Beranda',
      products: 'Produk',
      about: 'Tentang Kami',
      agency: 'Keagenan',
      register: 'Daftar Agen',
      orderWa: 'Pesan WhatsApp',
      admin: 'Admin',
      adminOpen: 'Dashboard Admin',
      menuOpen: 'Buka menu navigasi',
      menuClose: 'Tutup menu navigasi',
      lightMode: 'Mode Terang',
      darkMode: 'Mode Gelap',
    },
    splash: {
      loadingText: 'Memuat katalog resmi...',
      subtext: 'Jagonya Rawat Mesin Tanpa Bongkar!',
    },
    hero: {
      eyebrowPrefix: 'Memperkenalkan AKASHU',
      description:
        'Solusi aditif bahan bakar untuk kendaraan sepeda motor dan mobil berbahan bakar bensin maupun diesel. Dirancang untuk meningkatkan angka oktan bensin atau angka cetane solar, mendukung performa kendaraan, dan membantu perawatan sistem bahan bakar.',
      benefits: [
        'Lulus uji Lemigas',
        'Meningkatkan angka Octane/RON bensin',
        'Meningkatkan angka Cetane solar',
        'Membantu meningkatkan performa mesin',
      ],
      highlightLine: 'Produk pertama penghemat BBM yang lulus uji Lemigas!',
      ctaConsult: 'Konsultasi & Pemesanan',
      ctaProducts: 'Lihat Produk',
      ctaAgency: 'Peluang Menjadi Agen',
      viewDetail: 'Lihat detail →',
      statTestNo: 'Nomor Pengujian',
      statTrackRecord: 'Rekam Jejak Produk',
      statTrackRecordVal: 'Bensin sejak 2006 · Diesel sejak 2008',
      statSizes: 'Pilihan Kemasan',
      statSizesVal: '5 ml · 10 ml · 100 ml (5 Varian)',
    },
    category: {
      eyebrow: 'Kategori Produk AKASHU',
      title: 'Formula Khusus untuk Mesin Bensin & Diesel',
      subtitle:
        'Pilih varian sesuai jenis bahan bakar kendaraan Anda untuk melihat daftar kemasan dan informasi pemakaian lengkap.',
      gasolineKicker: 'Gasoline / Bensin',
      gasolineDesc:
        'Untuk sepeda motor dan mobil konsumsi bensin. Cairan aditif yang ditujukan membantu meningkatkan angka oktan (RON).',
      gasolineCta: 'Lihat Produk Bensin',
      dieselKicker: 'Diesel / Bio Solar · New Product',
      dieselDesc:
        'Untuk kendaraan konsumsi Bio Solar. Dirancang membantu meningkatkan angka Cetane dan mendukung kinerja mesin diesel.',
      dieselCta: 'Lihat Produk Diesel',
      gasolinePoints: [
        'Telah lulus uji Lemigas.',
        'Meningkatkan angka RON bensin.',
        'Membantu meningkatkan performa mesin.',
        'Membantu membuat konsumsi BBM lebih irit.',
        'Membantu meningkatkan efisiensi kinerja mesin.',
        'Membantu menjaga kondisi mesin kendaraan.',
      ],
      dieselPoints: [
        'Lulus uji Lemigas.',
        'Meningkatkan angka Cetane Diesel.',
        'Membantu mencegah penyumbatan pada filter solar.',
        'Membantu menghasilkan tarikan mesin responsif dan enteng.',
        'Membantu menghemat konsumsi BBM.',
        'Membantu menjaga kondisi mesin kendaraan.',
      ],
    },
    slider: {
      eyebrow: 'Katalog Produk AKASHU',
      title: 'Geser untuk Menjelajahi 5 Varian Produk',
      hint: 'Geser ke kiri atau kanan, seret dengan mouse, atau gunakan tombol panah.',
      all: 'Semua Produk',
      allShort: 'Semua',
      bensin: 'Bensin / Octane',
      bensinShort: 'Bensin',
      diesel: 'Diesel / Solar',
      dieselShort: 'Diesel',
      unitPrice: 'Harga satuan',
      discount: 'Diskon',
      detailBtn: 'Detail Produk',
      orderBtn: 'Pesan',
      showingPrefix: 'Menampilkan produk',
      showingOf: 'dari',
      disclaimerShort: 'Hasil dapat berbeda sesuai kondisi kendaraan',
      prevAria: 'Geser produk sebelumnya',
      nextAria: 'Geser produk berikutnya',
    },
    why: {
      eyebrow: 'Mengapa Memilih AKASHU?',
      title: 'Lima Alasan Mengapa Pengendara Memilih AKASHU',
      subtitle:
        'Disusun berdasarkan rekam jejak produksi sejak 2006 dan materi resmi produk AKASHU Liquid Racing Booster.',
      statStart: 'Awal produksi',
      statStandard: 'Uji standar',
      statLab: 'Dalam materi',
      partnerLink: 'Pelajari peluang kemitraan →',
    },
    lab: {
      eyebrow: 'Hasil Pengujian Laboratorium',
      description:
        'Materi resmi AKASHU mencantumkan pengujian pada lembaga dan metode berikut untuk mendukung transparansi informasi kepada konsumen dan calon mitra.',
      docTitle: 'Permintaan Bukti Dokumen Pengujian',
      docDesc:
        'Kami tidak menampilkan tiruan sertifikat atau logo lembaga. Untuk melihat dokumen bukti pengujian asli, hubungi distributor resmi secara langsung.',
      docCta: 'Minta dokumen asli via WhatsApp',
      chartKicker: 'Data Materi Uji Standar LEMIGAS · Bio Solar',
      chartTitle: 'Perbandingan Sebelum & Sesudah Penambahan AKASHU Diesel',
      chartDesc:
        'Angka berikut disajikan tepat sebagaimana tercantum dalam materi informasi produk AKASHU Cetane Diesel 100 ml.',
      chartNote:
        'Catatan: Hasil penggunaan aktual dapat berbeda berdasarkan kendaraan, kondisi mesin, jenis bahan bakar, takaran, serta gaya berkendara.',
    },
    video: {
      eyebrow: 'Cara Pakai AKASHU Liquid Racing Booster',
      title: 'Mudah Digunakan, Praktis untuk Kendaraan Anda',
      subtitle:
        'Tonton panduan singkat penggunaan AKASHU dan hitung takaran yang sesuai dengan kapasitas tangki kendaraan Anda.',
      playBtn: 'Putar Video Tutorial',
      playSub: 'YouTube Shorts · Cara Pakai AKASHU',
      openYt: 'Buka video di YouTube Shorts',
      step1Title: '01. Sepeda Motor',
      step1Val: '5 tetes / 1 liter bensin',
      step1Desc: 'Buka segel tutup botol, teteskan ke tangki, lalu nyalakan mesin.',
      step2Title: '02. Mobil Bensin',
      step2Val: '10 ml / 30 liter bensin',
      step2Desc: 'Untuk tangki penuh 40 liter, takaran 10 ml tetap dinyatakan aman.',
      step3Title: '03. Mesin Diesel',
      step3Val: '10 ml / 40 liter solar',
      step3Desc: 'Gunakan gelas takar saat mengisi solar penuh, jauhkan dari anak kecil.',
      calcTitle: 'Kalkulator Takaran Bahan Bakar',
      calcDesc:
        'Hitung estimasi takaran AKASHU berdasarkan petunjuk pemakaian pada materi produk.',
      modeMotor: 'Bensin Motor',
      modeCar: 'Bensin Mobil',
      modeDiesel: 'Diesel / Solar',
      litersLabel: 'Jumlah Pengisian BBM (liter)',
      outputLabel: 'Estimasi Takaran AKASHU',
      recommended: 'Rekomendasi kemasan:',
      viewPack: 'Lihat detail kemasan →',
    },
    shipping: {
      eyebrow: 'Informasi Pengiriman',
      title: 'Jadwal Kirim & Pilihan Ekspedisi',
      subtitle:
        'Ketentuan pengiriman dipisahkan sesuai keterangan pada materi masing-masing varian produk.',
      gasCardTitle: 'Pengiriman Setiap Hari Termasuk Minggu',
      dieselCardTitle: 'Ekspedisi Pulau Jawa: J&T · JNE · Wahana',
    },
    agency: {
      eyebrow: 'Peluang Keagenan AKASHU',
      title: 'Jadilah Bagian dari Jaringan Bisnis AKASHU',
      subTitle: 'Peluang Usaha Investasi Jangka Panjang',
      description:
        'Liquid AKASHU ditawarkan untuk kebutuhan kendaraan berbahan bakar bensin dan solar. Selama kendaraan masih membutuhkan bahan bakar, kebutuhan terhadap produk pendukung perawatan dan performa kendaraan tetap memiliki potensi pasar.',
      points: [
        'Mencakup dua pasar utama: sepeda motor & mobil bensin serta kendaraan bermesin diesel / Bio Solar.',
        'Lima pilihan kemasan (5 ml, 10 ml, dan 100 ml) untuk segmen pengguna yang beragam.',
        'Data pendaftaran langsung tersimpan di server database Google Sheets dan disusun otomatis ke WhatsApp.',
      ],
      ctaRegister: 'Daftar Menjadi Agen',
      ctaAsk: 'Tanyakan Peluang Kemitraan',
      formTitle: 'Tertarik Menjadi Agen AKASHU?',
      formDesc: 'Lengkapi formulir minat berikut. Data otomatis dikirim ke database & siap diteruskan ke WhatsApp',
      nameLabel: 'Nama Lengkap',
      waLabel: 'Nomor WhatsApp',
      cityLabel: 'Kota / Kabupaten',
      provinceLabel: 'Provinsi',
      jobLabel: 'Jenis Usaha atau Pekerjaan',
      notesLabel: 'Pesan Tambahan (Opsional)',
      submitBtn: 'Daftar & Kirim ke Database',
      directAdmin: 'Hubungi Admin Langsung',
      successTitle: 'Pendaftaran Tersimpan & Siap Dikirim',
      successDesc: 'Klik tombol di bawah untuk konfirmasi langsung ke WhatsApp Distributor.',
      sendWaBtn: 'Kirim ke WhatsApp Admin',
      copyBtn: 'Salin Pesan',
      copiedBtn: 'Tersalin',
      editBtn: 'Ubah data',
      syncSent: 'Terkirim ke Google Sheets via Apps Script.',
      syncQueued: 'Tersimpan di sistem lokal (atur URL Apps Script di Dashboard Admin untuk sinkronisasi otomatis ke Google Sheet).',
    },
    footer: {
      navTitle: 'Navigasi',
      contactTitle: 'Kontak Distributor & Pemesanan',
      description:
        'Produk aditif bahan bakar untuk kendaraan sepeda motor dan mobil berbahan bakar bensin maupun diesel.',
      chatBtn: 'Chat WhatsApp Sekarang',
      infoNote: 'Catatan Informasi:',
      adminLink: 'Login Admin',
    },
    modal: {
      close: 'Tutup detail produk',
      packLabel: 'Kemasan',
      savePrefix: 'Hemat',
      qtyLabel: 'Jumlah',
      subtotalLabel: 'Estimasi subtotal',
      orderNowTab: 'Formulir Order',
      directOrderBtn: 'Pesan Langsung (Simpan ke Database)',
      waOrderBtn: 'Pesan via WhatsApp',
      connectedPrefix: 'Terhubung langsung dengan',
      select9Btn: 'Pilih 9 Botol',
      tabBenefits: 'Manfaat & Keunggulan',
      tabUsage: 'Cara Pakai & Takaran',
      tabCompat: 'Kendaraan & Sistem',
      tabShipping: 'Pengiriman',
      extraAdvantages: 'Keunggulan Tambahan',
      doseCol: 'Takaran AKASHU',
      fuelCol: 'Jumlah Bahan Bakar',
      fuelLineTitle: 'Bagian Sistem Bahan Bakar (Fuel Line System)',
      compatCarsTitle: 'Contoh Kendaraan Diesel yang Cocok',
      compatMore: 'Dan kendaraan diesel lainnya',
      usageScopeTitle: 'Cakupan Penggunaan',
      orderFormTitle: 'Form Pemesanan Langsung (Google Sheet DB)',
      orderFormDesc:
        'Isi data pemesanan di bawah. Pesanan langsung tercatat di server database Google Sheets (Apps Script) & siap dikonfirmasi via WhatsApp.',
      custName: 'Nama Pemesan',
      custWa: 'Nomor WhatsApp Aktif',
      custCity: 'Kota / Kabupaten',
      custAddr: 'Alamat Pengiriman Lengkap',
      payMethod: 'Metode Pembayaran',
      custNotes: 'Catatan Tambahan (Opsional)',
      submitOrderBtn: 'Kirim Pesanan ke Database',
      submittingBtn: 'Mengirim ke server...',
      orderSuccessTitle: 'Pesanan Berhasil Dicatat!',
      orderIdLabel: 'ID Pesanan',
      orderWaConfirm: 'Lanjutkan Konfirmasi ke WhatsApp',
      newOrderBtn: 'Buat Pesanan Lain',
    },
    floating: {
      ariaPrefix: 'Chat WhatsApp Distributor',
    },
  },
  en: {
    nav: {
      home: 'Home',
      products: 'Products',
      about: 'About Us',
      agency: 'Agency',
      register: 'Join Agent',
      orderWa: 'Order WhatsApp',
      admin: 'Admin',
      adminOpen: 'Admin Dashboard',
      menuOpen: 'Open navigation menu',
      menuClose: 'Close navigation menu',
      lightMode: 'Light Mode',
      darkMode: 'Dark Mode',
    },
    splash: {
      loadingText: 'Loading official catalog...',
      subtext: 'Engine Care Specialist Without Disassembly!',
    },
    hero: {
      eyebrowPrefix: 'Introducing AKASHU',
      description:
        'Fuel additive solution for gasoline and diesel motorcycles and cars. Formulated to raise gasoline octane (RON) or diesel cetane ratings, support engine performance, and help maintain your fuel line system.',
      benefits: [
        'LEMIGAS lab-tested',
        'Boosts gasoline Octane / RON',
        'Boosts diesel Cetane rating',
        'Supports responsive engine performance',
      ],
      highlightLine: 'The first fuel-saving additive tested by LEMIGAS!',
      ctaConsult: 'Consult & Order',
      ctaProducts: 'Explore Products',
      ctaAgency: 'Agency Opportunity',
      viewDetail: 'View details →',
      statTestNo: 'Test Reference',
      statTrackRecord: 'Product Track Record',
      statTrackRecordVal: 'Gasoline since 2006 · Diesel since 2008',
      statSizes: 'Pack Sizes',
      statSizesVal: '5 ml · 10 ml · 100 ml (5 Variants)',
    },
    category: {
      eyebrow: 'AKASHU Product Categories',
      title: 'Dedicated Formulas for Gasoline & Diesel Engines',
      subtitle:
        'Choose your vehicle fuel category to browse packaging sizes and complete usage instructions.',
      gasolineKicker: 'Gasoline / Octane',
      gasolineDesc:
        'For gasoline motorcycles and cars. Liquid additive formulated to help elevate fuel octane rating (RON).',
      gasolineCta: 'View Gasoline Products',
      dieselKicker: 'Diesel / Bio Solar · New Product',
      dieselDesc:
        'For Bio Solar and diesel engines. Designed to help increase Cetane number and support cleaner combustion.',
      dieselCta: 'View Diesel Products',
      gasolinePoints: [
        'LEMIGAS laboratory tested.',
        'Increases gasoline RON rating.',
        'Helps enhance engine performance.',
        'Helps improve fuel efficiency.',
        'Supports smoother combustion efficiency.',
        'Helps protect long-term engine condition.',
      ],
      dieselPoints: [
        'LEMIGAS laboratory tested.',
        'Raises diesel Cetane rating.',
        'Helps prevent diesel filter clogging.',
        'Delivers lighter, more responsive throttle.',
        'Helps reduce fuel consumption.',
        'Helps maintain diesel engine longevity.',
      ],
    },
    slider: {
      eyebrow: 'AKASHU Product Catalog',
      title: 'Swipe to Explore All 5 Product Variants',
      hint: 'Swipe left or right, drag with mouse, or use the arrow buttons.',
      all: 'All Products',
      allShort: 'All',
      bensin: 'Gasoline / Octane',
      bensinShort: 'Gasoline',
      diesel: 'Diesel / Solar',
      dieselShort: 'Diesel',
      unitPrice: 'Unit price',
      discount: 'Save',
      detailBtn: 'View Details',
      orderBtn: 'Order',
      showingPrefix: 'Showing product',
      showingOf: 'of',
      disclaimerShort: 'Actual results vary by vehicle condition',
      prevAria: 'Previous products',
      nextAria: 'Next products',
    },
    why: {
      eyebrow: 'Why Choose AKASHU?',
      title: 'Five Reasons Drivers Trust AKASHU',
      subtitle:
        'Backed by production history since 2006 and official AKASHU Liquid Racing Booster documentation.',
      statStart: 'In production',
      statStandard: 'Lab standard',
      statLab: 'Referenced labs',
      partnerLink: 'Explore partnership opportunity →',
    },
    lab: {
      eyebrow: 'Laboratory Testing Results',
      description:
        'Official AKASHU product literature cites the following institutions and methods to support transparency for customers and partners.',
      docTitle: 'Request Original Test Documentation',
      docDesc:
        'We do not display fabricated certificates or third-party seals. Contact the official distributor directly to request original lab documentation.',
      docCta: 'Request documents via WhatsApp',
      chartKicker: 'LEMIGAS Standard Bio Solar Test Data',
      chartTitle: 'Before & After Adding AKASHU Diesel',
      chartDesc:
        'The figures below are presented as listed in the official AKASHU Cetane Diesel 100 ml product documentation.',
      chartNote:
        'Note: Actual real-world results may vary depending on vehicle, engine condition, fuel grade, dosage, and driving habits.',
    },
    video: {
      eyebrow: 'How to Use AKASHU Liquid Racing Booster',
      title: 'Simple Application for Everyday Vehicles',
      subtitle:
        'Watch the short guide and calculate the recommended AKASHU dosage for your fuel tank capacity.',
      playBtn: 'Play Tutorial Video',
      playSub: 'YouTube Shorts · How to Use AKASHU',
      openYt: 'Open video on YouTube Shorts',
      step1Title: '01. Motorcycle',
      step1Val: '5 drops / 1 liter gasoline',
      step1Desc: 'Unseal bottle, add drops to tank, and start your engine.',
      step2Title: '02. Gasoline Car',
      step2Val: '10 ml / 30 liters gasoline',
      step2Desc: 'For a 40-liter full tank, a 10 ml dose remains safe.',
      step3Title: '03. Diesel Engine',
      step3Val: '10 ml / 40 liters diesel',
      step3Desc: 'Use a measuring cup when refueling. Keep out of reach of children.',
      calcTitle: 'Fuel Dosage Calculator',
      calcDesc:
        'Estimate the AKASHU dose based on official packaging directions.',
      modeMotor: 'Gasoline Bike',
      modeCar: 'Gasoline Car',
      modeDiesel: 'Diesel / Solar',
      litersLabel: 'Fuel Fill Volume (liters)',
      outputLabel: 'Estimated AKASHU Dosage',
      recommended: 'Recommended pack:',
      viewPack: 'View pack details →',
    },
    shipping: {
      eyebrow: 'Shipping Information',
      title: 'Dispatch Schedule & Couriers',
      subtitle:
        'Shipping schedules are listed per product variant according to official materials.',
      gasCardTitle: 'Daily Dispatch Including Sundays',
      dieselCardTitle: 'Java Island Couriers: J&T · JNE · Wahana',
    },
    agency: {
      eyebrow: 'AKASHU Agency Program',
      title: 'Become Part of the AKASHU Distribution Network',
      subTitle: 'Long-Term Sustainable Business Opportunity',
      description:
        'AKASHU liquid additives serve everyday gasoline and diesel vehicles. As long as vehicles consume fuel, demand for engine-care and performance support remains continuous.',
      points: [
        'Covers two core markets: gasoline motorcycles/cars and diesel / Bio Solar vehicles.',
        'Five convenient bottle sizes (5 ml, 10 ml, and 100 ml) for diverse customer segments.',
        'Registrations are logged directly to your Google Sheets Apps Script database and prepared for WhatsApp.',
      ],
      ctaRegister: 'Apply as Agent',
      ctaAsk: 'Ask About Partnership',
      formTitle: 'Interested in Becoming an AKASHU Agent?',
      formDesc: 'Complete the form below. Your application saves to the database and prepares a WhatsApp message to',
      nameLabel: 'Full Name',
      waLabel: 'WhatsApp Number',
      cityLabel: 'City / Regency',
      provinceLabel: 'Province',
      jobLabel: 'Current Business or Occupation',
      notesLabel: 'Additional Notes (Optional)',
      submitBtn: 'Submit & Save to Database',
      directAdmin: 'Message Admin Directly',
      successTitle: 'Registration Saved & Ready to Send',
      successDesc: 'Click below to confirm directly with the official distributor via WhatsApp.',
      sendWaBtn: 'Send via WhatsApp',
      copyBtn: 'Copy Message',
      copiedBtn: 'Copied',
      editBtn: 'Edit details',
      syncSent: 'Sent to Google Sheets via Apps Script.',
      syncQueued: 'Saved locally (set your Apps Script Web App URL in Admin Dashboard to sync automatically).',
    },
    footer: {
      navTitle: 'Navigation',
      contactTitle: 'Distributor Contact & Orders',
      description:
        'Fuel additive products for gasoline and diesel motorcycles, cars, and heavy vehicles.',
      chatBtn: 'Chat on WhatsApp Now',
      infoNote: 'Information Notice:',
      adminLink: 'Admin Login',
    },
    modal: {
      close: 'Close product details',
      packLabel: 'Pack',
      savePrefix: 'Save',
      qtyLabel: 'Quantity',
      subtotalLabel: 'Estimated subtotal',
      orderNowTab: 'Order Form',
      directOrderBtn: 'Order Now (Save to DB)',
      waOrderBtn: 'Order via WhatsApp',
      connectedPrefix: 'Connected directly with',
      select9Btn: 'Select 9 Bottles',
      tabBenefits: 'Benefits & Highlights',
      tabUsage: 'How to Use & Dosage',
      tabCompat: 'Vehicles & System',
      tabShipping: 'Shipping',
      extraAdvantages: 'Additional Advantages',
      doseCol: 'AKASHU Dose',
      fuelCol: 'Fuel Volume',
      fuelLineTitle: 'Fuel Line System Components',
      compatCarsTitle: 'Compatible Diesel Vehicles',
      compatMore: 'And other diesel vehicles',
      usageScopeTitle: 'Application Scope',
      orderFormTitle: 'Direct Order Form (Google Sheet DB)',
      orderFormDesc:
        'Enter your delivery details below. Your order is sent to the Google Sheets Apps Script database and ready for WhatsApp confirmation.',
      custName: 'Customer Name',
      custWa: 'Active WhatsApp Number',
      custCity: 'City / Regency',
      custAddr: 'Full Delivery Address',
      payMethod: 'Payment Method',
      custNotes: 'Order Notes (Optional)',
      submitOrderBtn: 'Submit Order to Database',
      submittingBtn: 'Sending to server...',
      orderSuccessTitle: 'Order Recorded Successfully!',
      orderIdLabel: 'Order ID',
      orderWaConfirm: 'Continue Confirmation on WhatsApp',
      newOrderBtn: 'Place Another Order',
    },
    floating: {
      ariaPrefix: 'WhatsApp Distributor Chat',
    },
  },
};
