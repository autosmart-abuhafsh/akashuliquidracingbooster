export type FuelCategory = 'bensin' | 'diesel';

export interface ProductImage {
  src: string;
  alt: string;
  caption?: string;
}

export interface DosingRow {
  dose: string;
  fuelVolume: string;
}

export interface ProductShippingInfo {
  cutoff: string;
  days: string;
  receiptUpdate?: string;
  couriers?: string[];
  notes: string[];
}

export interface ProductItem {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  category: FuelCategory;
  fuelLabel: string;
  vehicleTarget: string;
  volumeLabel: string;
  volumeMl: number;
  normalPrice: number | null;
  currentPrice: number;
  badgeText?: string;
  subtitle: string;
  summary: string;
  description: string;
  images: ProductImage[];
  highlights: string[];
  benefits: string[];
  fuelLineParts?: string[];
  compatibleVehicles?: string[];
  usageScope?: string[];
  lemigasTestNote?: {
    torque: string;
    power: string;
    opacity: string;
  };
  howToUse: string[];
  dosingTable?: DosingRow[];
  usageNote?: string;
  promo?: {
    title: string;
    minQty: number;
    keyword: string;
    description: string;
  };
  extraAdvantages: string[];
  shipping: ProductShippingInfo;
  yearNote?: string;
  closingNote?: string;
}

export const PRODUCTS: ProductItem[] = [
  {
    id: 'octane-100ml',
    slug: 'akashu-octane-100ml',
    name: 'AKASHU Liquid Racing Booster Octane 100 ml',
    shortName: 'Racing Booster Octane',
    category: 'bensin',
    fuelLabel: 'Bensin / Octane',
    vehicleTarget: 'Khusus Mobil Bensin',
    volumeLabel: '100 ml',
    volumeMl: 100,
    normalPrice: 170000,
    currentPrice: 150000,
    badgeText: 'Hemat Rp20.000',
    subtitle: 'Pertalite Jadi Rasa Pertamax',
    summary:
      'Kemasan hemat 100 ml untuk mobil bensin, setara perawatan hingga 300 liter bahan bakar.',
    description:
      'Formula cairan aditif 100% bahan impor dengan kontrol kualitas ketat untuk pengguna mobil berbahan bakar bensin. Telah melalui pengujian LEMIGAS dan Sucofindo sebagaimana dicantumkan dalam materi produk.',
    images: [
      {
        src: '/assets/aistudio/1000101564_90345fdd.jpg',
        alt: 'Botol AKASHU Liquid Racing Booster Octane 100 ml untuk bensin',
      },
    ],
    highlights: [
      'Meningkatkan angka oktan 2–3 RON atau lebih',
      'Potensi hemat konsumsi BBM hingga 20%*',
      'Cairan homogen otomatis tanpa masa kedaluwarsa',
    ],
    benefits: [
      'Membantu meningkatkan angka oktan sebanyak 2–3 RON atau lebih (Research Octane Number).',
      'Pertalite menjadi rasa Pertamax, bahkan diklaim dapat setara Pertamax Plus.',
      'Membantu menghemat konsumsi BBM hingga 20% (klaim materi produk).',
      'Membantu membuat mesin lebih awet, halus, dan tarikan lebih enteng.',
      'Membantu mengatasi knocking atau suara ngelitik pada mesin.',
      'Ramah lingkungan: materi produk mengklaim dapat menurunkan emisi CO, SOx, dan Pb hingga 0%.',
      'Cairan bersifat homogen secara otomatis dan dinyatakan tidak memiliki masa kedaluwarsa.',
    ],
    howToUse: [
      'Ukur takaran AKASHU sesuai jumlah bensin pada tangki kendaraan.',
      'Tuangkan ke tangki bensin sesuai tabel takaran di bawah ini.',
      'Cairan akan bercampur (homogen) secara otomatis dengan bahan bakar.',
    ],
    dosingTable: [
      { dose: '10 ml', fuelVolume: '30 liter bensin' },
      { dose: '20 ml', fuelVolume: '60 liter bensin' },
      { dose: '100 ml', fuelVolume: '300 liter bensin' },
    ],
    usageNote:
      'Apabila tangki kendaraan terisi penuh sebanyak 40 liter, materi produk menyatakan bahwa penggunaan takaran 10 ml tetap aman. Materi produk juga menyatakan tidak ada istilah salah takar karena AKASHU aman digunakan dalam jangka panjang dan telah diproduksi sejak tahun 2006.',
    extraAdvantages: [
      'Membantu menghaluskan suara mesin.',
      'Membantu membuat tarikan lebih responsif.',
      'Klaim penghematan BBM hingga 40% pada materi promosi tertentu.',
      'Diklaim aman untuk semua jenis mobil bensin.',
      'Produk lokal berkualitas internasional.',
    ],
    shipping: {
      cutoff: 'Order sebelum pukul 16.30 WIB dikirim di hari yang sama',
      days: 'Hari libur dan hari Minggu tetap buka',
      receiptUpdate: 'Update nomor resi dilakukan setiap pukul 20.00 WIB',
      notes: [
        'Order sebelum pukul 16.30 WIB akan dikirim pada hari yang sama.',
        'Order setelah pukul 17.00 WIB akan dikirim pada hari berikutnya.',
        'Hari libur dan hari Minggu tetap buka.',
        'Update nomor resi dilakukan setiap pukul 20.00 WIB.',
      ],
    },
    yearNote: 'Diproduksi sejak tahun 2006',
    closingNote: 'Cintai produk dalam negeri — pilih AKASHU Racing Booster!',
  },
  {
    id: 'octane-10ml',
    slug: 'akashu-octane-10ml',
    name: 'AKASHU Liquid Racing Booster Octane 10 ml',
    shortName: 'Racing Booster Octane',
    category: 'bensin',
    fuelLabel: 'Bensin / Octane',
    vehicleTarget: 'Mobil & Motor Bensin',
    volumeLabel: '10 ml',
    volumeMl: 10,
    normalPrice: null,
    currentPrice: 20000,
    subtitle: 'Praktis untuk Harian & Perjalanan Jauh',
    summary:
      'Kemasan tetes 10 ml lulus uji LEMIGAS No.82/BLM7 1/PK/08 untuk perawatan rutin Fuel Line System.',
    description:
      'Produk pertama penghemat BBM yang lulus uji LEMIGAS (No.82/BLM7 1/PK/08). Dirancang untuk meningkatkan angka oktan bahan bakar (RON) sekaligus membantu menjaga kebersihan saluran bahan bakar.',
    images: [
      {
        src: '/assets/aistudio/1000101567_5f1ba02d.jpg',
        alt: 'Botol AKASHU Liquid Racing Booster Octane 10 ml untuk bensin',
      },
      {
        src: '/assets/aistudio/1000101563_4c625b5e.jpg',
        alt: 'Kemasan kotak merah-hitam AKASHU Power Liquid 10 ml',
        caption: 'Kemasan dus Power Liquid 10 ml',
      },
    ],
    highlights: [
      'Lulus uji LEMIGAS No.82/BLM7 1/PK/08',
      'Membantu membersihkan karat & deposit bahan bakar',
      'Direkomendasikan untuk dalam & luar kota',
    ],
    benefits: [
      'Nilai oktan bensin Premium atau Pertalite diklaim dapat menjadi setara Pertamax, sedangkan penggunaan pada Pertamax diklaim dapat meningkatkan kualitasnya hingga setara Pertamax Turbo.',
      'Membantu mengurangi gejala ngelitik atau knocking pada mesin.',
      'Membantu meningkatkan performa mesin sehingga tarikan terasa berbeda, lebih responsif, dan enteng.',
      'Konsumsi BBM diklaim dapat menjadi lebih irit 20%–40%.',
      'Membantu meningkatkan efisiensi dan meringankan kinerja mesin sehingga mesin kendaraan menjadi lebih awet.',
      'Materi produk menyatakan tidak ada efek samping pada mesin.',
      'Membantu membersihkan saluran bahan bakar dari karat maupun deposit atau endapan lainnya.',
      'Membantu merawat dan menjaga kebersihan Fuel Line System kendaraan.',
      'Diklaim mampu mereduksi gas buang CO maupun HC sehingga lebih ramah lingkungan.',
    ],
    fuelLineParts: [
      'Karburator',
      'Injector',
      'Intake Valve',
      'Inlet Port',
      'Ruang pembakaran',
    ],
    howToUse: [
      'Gunakan kemasan 5 ml untuk sepeda motor atau kemasan 10 ml untuk mobil.',
      'Tuangkan ke dalam tangki bahan bakar saat pengisian bensin.',
      'Direkomendasikan untuk penggunaan rutin sehari-hari, baik perjalanan dalam kota maupun luar kota.',
    ],
    dosingTable: [
      { dose: '5 ml', fuelVolume: 'Rekomendasi sepeda motor' },
      { dose: '10 ml', fuelVolume: 'Rekomendasi mobil (hingga 30–40 liter)' },
    ],
    extraAdvantages: [
      'Produk pertama penghemat BBM yang lulus uji LEMIGAS.',
      'Cocok untuk penggunaan rutin harian.',
    ],
    shipping: {
      cutoff: 'Konfirmasi batas pengiriman melalui WhatsApp admin',
      days: 'Hubungi admin untuk jadwal kirim hari libur',
      notes: [
        'Tanyakan estimasi ongkir dan jadwal pengiriman langsung kepada Distributor Akashu Abu Ayyub melalui WhatsApp.',
      ],
    },
  },
  {
    id: 'octane-motor-5ml',
    slug: 'akashu-octane-motor-5ml',
    name: 'AKASHU Liquid Racing Booster Octane Motor 5 ml',
    shortName: 'Octane Motor',
    category: 'bensin',
    fuelLabel: 'Bensin / Sepeda Motor',
    vehicleTarget: 'Khusus Sepeda Motor',
    volumeLabel: '5 ml',
    volumeMl: 5,
    normalPrice: null,
    currentPrice: 10000,
    badgeText: 'Promo 9 Botol',
    subtitle: 'Tetes Praktis — Langsung Whuss... Whusss!',
    summary:
      'Formulasi tetes khusus sepeda motor berbahan bakar Pertalite maupun Pertamax. Aman tanpa kerak di tangki.',
    description:
      'Cairan aditif untuk sepeda motor yang menggunakan bahan bakar bensin, seperti Pertalite dan Pertamax. Terpercaya sejak 2006 dan diklaim sebagai produk pertama di Indonesia yang lulus uji laboratorium Lemigas tahun 2008 (No.82/BLM7 1/PK/08).',
    images: [
      {
        src: '/assets/aistudio/1000101567_5f1ba02d.jpg',
        alt: 'Ilustrasi botol tetes AKASHU seri Bensin untuk varian Octane Motor 5 ml',
        caption: 'Ilustrasi seri botol tetes Bensin (produk yang dikirim kemasan 5 ml)',
      },
    ],
    highlights: [
      'Cukup 5 tetes per 1 liter bensin',
      'Tarikan spontan, enteng & suara mesin lebih halus',
      'Promo order 9 botol: ketik "Mau Bonus"',
    ],
    benefits: [
      'Hemat BBM hingga 20% (klaim konsumen).',
      'Tarikan spontan dan enteng.',
      'Membantu memperpanjang interval pergantian oli.',
      'Membantu menghasilkan suara mesin lebih halus.',
      'Cairan bersifat homogen secara otomatis.',
      'Terbukti aman 100% tanpa meninggalkan kerak di dalam tangki kendaraan (materi produk).',
    ],
    howToUse: [
      'Buka segel tutup botol.',
      'Teteskan 5 tetes AKASHU untuk setiap 1 liter bensin ke dalam tangki kendaraan.',
      'Nyalakan mesin. Langsung whuss... whusss!',
    ],
    dosingTable: [
      { dose: '5 tetes', fuelVolume: '1 liter bensin' },
      { dose: '15 tetes', fuelVolume: '3 liter bensin' },
      { dose: '25 tetes', fuelVolume: '5 liter bensin' },
    ],
    promo: {
      title: 'Mau Bonus?',
      minQty: 9,
      keyword: 'Mau Bonus',
      description:
        'Untuk pemesanan langsung sebanyak 9 botol, silakan chat admin dengan mengetik "Mau Bonus".',
    },
    extraAdvantages: [
      'Terpercaya sejak tahun 2006.',
      'Lulus uji laboratorium Lemigas tahun 2008 (No.82/BLM7 1/PK/08).',
    ],
    shipping: {
      cutoff: 'Konfirmasi batas pengiriman melalui WhatsApp admin',
      days: 'Hubungi admin untuk ketersediaan stok & promo bonus',
      notes: [
        'Tanyakan informasi pengiriman & promo 9 botol melalui WhatsApp Distributor Akashu Abu Ayyub.',
      ],
    },
    yearNote: 'Terpercaya sejak tahun 2006',
    closingNote: 'Selamat berbelanja. Baarakallahu fiikum.',
  },
  {
    id: 'cetane-diesel-100ml',
    slug: 'akashu-cetane-diesel-100ml',
    name: 'AKASHU Racing Booster Cetane Diesel 100 ml',
    shortName: 'Cetane Diesel',
    category: 'diesel',
    fuelLabel: 'Diesel / Bio Solar',
    vehicleTarget: 'Mobil, Bus, Alat Berat & Genset',
    volumeLabel: '100 ml',
    volumeMl: 100,
    normalPrice: 200000,
    currentPrice: 170000,
    badgeText: 'Diskon & Free Shipping',
    subtitle: 'AKASHU Cetane Diesel Fuel Treatment',
    summary:
      'Aditif organik impor untuk mesin diesel konvensional maupun Common Rail. Bantu netralisir sulfur & cegah filter tersumbat.',
    description:
      'AKASHU Aditif Cetane Number adalah liquid berbahan kimia organik impor yang diklaim aman 100% untuk mesin dan telah menjalani uji laboratorium di Lemigas. Diproduksi dan dipasarkan sejak tahun 2008 sebagaimana keterangan materi produk.',
    images: [
      {
        src: '/assets/aistudio/1000101561_3b46a6fa.jpg',
        alt: 'Botol hitam AKASHU Racing Booster Cetane Diesel 100 ml untuk solar',
      },
    ],
    highlights: [
      'Uji Bio Solar: Torsi +2,10% · Daya +2,15% · Opasitas -10,16%',
      'Free Shipping sesuai penawaran materi produk',
      'Cocok untuk Common Rail, Bus, Genset & Alat Berat',
    ],
    benefits: [
      'Mampu membantu menetralisir sulfur pada BBM.',
      'Membantu mencegah penyumbatan pada filter solar.',
      'Membantu menghasilkan tarikan mesin yang responsif dan enteng.',
      'Penghematan konsumsi BBM hingga 20% (klaim konsumen).',
      'Membantu menjaga kondisi mesin kendaraan diesel.',
      'Hasil uji standar Lemigas pada Bio Solar: Torsi lebih tinggi 2,10%, Daya lebih tinggi 2,15%, Opasitas lebih rendah 10,16%.',
    ],
    lemigasTestNote: {
      torque: '+2,10%',
      power: '+2,15%',
      opacity: '-10,16%',
    },
    compatibleVehicles: [
      'Fortuner',
      'Pajero Sport',
      'Chevrolet Captiva',
      'Hyundai Santa Fe',
      'Chevrolet Trailblazer',
      'Toyota Land Cruiser',
      'Mercedes-Benz Diesel',
      'BMW Diesel',
      'Hyundai Palisade',
      'Hyundai Staria',
      'Hyundai H1',
      'Land Rover Diesel',
      'Range Rover Diesel',
      'Bus Mercedes-Benz',
      'Bus Scania',
      'Bus Hino',
      'Bus MAN',
    ],
    usageScope: [
      'Kendaraan bermotor dan alat berat bermesin diesel konvensional maupun mesin diesel Common Rail.',
      'Genset bermesin diesel.',
      'Mesin diesel pabrik.',
      'Mesin diesel kereta api.',
    ],
    howToUse: [
      'Tuangkan AKASHU Diesel Fuel Treatment ke dalam tangki saat mengisi solar penuh.',
      'Gunakan takaran 10 ml untuk setiap 40 liter solar.',
      'Tambahkan setiap kali Anda mengisi bahan bakar.',
      'Gunakan gelas takar saat menuangkan produk ke dalam tangki.',
      'Jauhkan produk dari jangkauan anak kecil.',
    ],
    dosingTable: [
      { dose: '10 ml', fuelVolume: '40 liter solar' },
      { dose: '20 ml', fuelVolume: '80 liter solar' },
      { dose: '100 ml', fuelVolume: '400 liter solar' },
    ],
    extraAdvantages: [
      'FREE SHIPPING sebagaimana penawaran yang tercantum dalam materi produk.',
      'Diproduksi dan dipasarkan sejak tahun 2008 sebagaimana keterangan materi produk ini.',
    ],
    shipping: {
      cutoff: 'Batas order pukul 16.00 WIB',
      days: 'Hari kerja Senin–Sabtu (Minggu chat terlebih dahulu)',
      couriers: ['J&T', 'JNE', 'Wahana'],
      notes: [
        'Pengiriman wilayah Pulau Jawa dapat menggunakan J&T, JNE, atau Wahana.',
        'Batas order pukul 16.00 WIB. Order di luar jam tersebut berpotensi dikirim pada hari berikutnya.',
        'Hari kerja: Senin–Sabtu.',
        'Untuk hari Minggu, silakan chat terlebih dahulu agar pesanan dapat dikirim pada hari yang sama.',
      ],
    },
    yearNote: 'Diproduksi dan dipasarkan sejak tahun 2008',
  },
  {
    id: 'cetane-diesel-10ml',
    slug: 'akashu-cetane-diesel-10ml',
    name: 'AKASHU Racing Booster Cetane Diesel 10 ml',
    shortName: 'Cetane Diesel',
    category: 'diesel',
    fuelLabel: 'Diesel / Bio Solar',
    vehicleTarget: 'Harian Dalam & Luar Kota',
    volumeLabel: '10 ml',
    volumeMl: 10,
    normalPrice: 25000,
    currentPrice: 23000,
    badgeText: 'New · Hemat Rp2.000',
    subtitle: 'Tingkatkan Kualitas Solar 48 Menjadi 53*',
    summary:
      'Kemasan praktis 10 ml untuk membantu meningkatkan angka Cetane solar dan menjaga kebersihan injector.',
    description:
      'AKASHU Cetane Diesel NEW! cairan aditif yang dirancang untuk membantu meningkatkan kualitas bahan bakar solar melalui peningkatan angka Cetane. Lulus uji LEMIGAS No.82/BLM7 1/PK/08.',
    images: [
      {
        src: '/assets/aistudio/1000101565_5e91423a.jpg',
        alt: 'Botol dan kotak AKASHU Racing Booster Cetane Diesel 10 ml',
      },
      {
        src: '/assets/aistudio/1000101562_e178cc81.jpg',
        alt: 'Botol tetes hitam AKASHU Cetane Diesel 10 ml',
        caption: 'Tampak botol tetes 10 ml',
      },
      {
        src: '/assets/aistudio/1000101566_1995d3d8.jpg',
        alt: 'Kotak kemasan biru-putih AKASHU Power Liquid 10 ml',
        caption: 'Kemasan dus Power Liquid 10 ml',
      },
    ],
    highlights: [
      'Solar 48 diklaim meningkat ke Cetane 53 (setara Dex)*',
      'Bantu bersihkan saluran bahan bakar & ruang bakar',
      'Potensi irit BBM 20%–40%*',
    ],
    benefits: [
      'Angka Cetane Diesel Solar 48 diklaim dapat meningkat menjadi 53, setara dengan Pertamina Dex.',
      'Membantu mengurangi gejala ngelitik atau knocking pada mesin.',
      'Membantu meningkatkan performa mesin sehingga tarikan terasa lebih responsif dan enteng.',
      'Konsumsi BBM diklaim menjadi lebih irit 20%–40%.',
      'Membantu meningkatkan efisiensi kinerja mesin sehingga terasa lebih ringan.',
      'Membantu menjaga mesin kendaraan agar lebih awet.',
      'Materi produk menyatakan tidak ada efek samping pada mesin.',
      'Membantu membersihkan saluran bahan bakar dari karat maupun deposit atau endapan lainnya.',
      'Diklaim mampu mereduksi gas buang CO maupun HC sehingga lebih ramah lingkungan.',
    ],
    fuelLineParts: [
      'Karburator',
      'Injector',
      'Intake Valve',
      'Inlet Port',
      'Ruang pembakaran',
    ],
    howToUse: [
      'Tuangkan ke dalam tangki bahan bakar diesel saat mengisi solar.',
      'Direkomendasikan untuk penggunaan rutin sehari-hari, baik perjalanan dalam kota maupun luar kota.',
      'Gunakan acuan takaran 10 ml untuk setiap 40 liter solar.',
    ],
    dosingTable: [
      { dose: '5 ml', fuelVolume: '20 liter solar' },
      { dose: '10 ml', fuelVolume: '40 liter solar' },
    ],
    extraAdvantages: [
      'Produk baru (NEW PRODUCT) seri Cetane Diesel kemasan ekonomis.',
      'Lulus uji LEMIGAS No.82/BLM7 1/PK/08.',
    ],
    shipping: {
      cutoff: 'Konfirmasi batas pengiriman melalui WhatsApp admin',
      days: 'Hubungi admin untuk informasi pengiriman terbaru',
      notes: [
        'Tanyakan ongkir & ketersediaan stok langsung kepada Distributor Akashu Abu Ayyub via WhatsApp.',
      ],
    },
  },
];

export interface AdvantageItem {
  number: string;
  title: string;
  description: string;
  quote?: {
    text: string;
    source: string;
  };
  highlightTag?: string;
}

export const ADVANTAGES: AdvantageItem[] = [
  {
    number: '01',
    title: 'Lulus Uji dan Dapat Dipasarkan',
    description:
      'Materi pemasaran AKASHU menyatakan bahwa produk ini memenuhi standar oktan booster yang tidak mengubah komposisi bahan bakar maupun menimbulkan senyawa merugikan, sehingga dapat dipasarkan.',
    quote: {
      text: '"Memilih oktan booster yang baik adalah memastikan zat itu tidak mengubah komposisi dari bahan bakar itu sendiri atau justru menimbulkan senyawa lain yang merugikan," jelas Lis dalam seminar forum kajian industri nasional tentang penggunaan Enhance Octane Booster Non-Oxygenated dalam bahan bakar bensin di Hotel Bidakara, Rabu (3/7/2013).',
      source: 'Sumber: Tribunnews',
    },
    highlightTag: 'LEMIGAS No.82/BLM7 1/PK/08',
  },
  {
    number: '02',
    title: 'Terbukti dan Teruji',
    description:
      'Sejak diproduksi pada tahun 2006 hingga sekarang, AKASHU telah dipasarkan dalam jumlah ribuan bahkan jutaan botol. Formula aditif AKASHU diklaim telah terbukti tidak merusak mesin apabila digunakan dalam jangka panjang, dan telah melalui pengujian laboratorium Lemigas, Sucofindo, serta Dynotest sebagaimana dicantumkan dalam materi produk.',
  },
  {
    number: '03',
    title: 'Membantu Merawat Mesin',
    description:
      'Dengan menggunakan cairan formula AKASHU pada kendaraan, pengguna turut membantu merawat mesin kendaraan. Penggunaan ditujukan untuk membantu memperpanjang usia mesin, menjaga kestabilan, dan mendukung kondisi mesin agar tetap terawat.',
  },
  {
    number: '04',
    title: 'Membantu Menghemat Bahan Bakar',
    description:
      'AKASHU Racing Booster adalah cairan penambah angka Octane atau angka Cetane untuk sepeda motor maupun mobil. Materi produk menyebutkan potensi penghematan konsumsi BBM hingga 20% serta membantu mereduksi emisi gas buang CO maupun HC.',
  },
  {
    number: '05',
    title: 'Peluang Usaha dan Investasi Jangka Panjang',
    description:
      'Liquid AKASHU memiliki potensi pasar selama kendaraan masih menggunakan bahan bakar bensin dan solar. Karena kebutuhan bahan bakar berlangsung berkelanjutan, produk ini ditawarkan sebagai peluang usaha dan investasi jangka panjang bagi calon mitra maupun agen.',
  },
];

export const LAB_INSTITUTIONS = [
  {
    name: 'LEMIGAS',
    detail: 'Nomor pengujian pada materi produk: No.82/BLM7 1/PK/08',
  },
  {
    name: 'Sucofindo',
    detail: 'Disebutkan dalam materi pengujian laboratorium produk bensin',
  },
  {
    name: 'Dynotest',
    detail: 'Disebutkan dalam materi pengujian performa kendaraan',
  },
];

export const DIESEL_LAB_RESULTS = [
  {
    metric: 'Torsi',
    value: '+2,10%',
    numericDelta: 2.1,
    direction: 'up' as const,
    note: 'Torsi lebih tinggi setelah penambahan AKASHU Diesel pada Bio Solar',
    barWidthPct: 68,
  },
  {
    metric: 'Daya',
    value: '+2,15%',
    numericDelta: 2.15,
    direction: 'up' as const,
    note: 'Daya lebih tinggi setelah penambahan AKASHU Diesel pada Bio Solar',
    barWidthPct: 72,
  },
  {
    metric: 'Opasitas',
    value: '-10,16%',
    numericDelta: -10.16,
    direction: 'down' as const,
    note: 'Opasitas asap lebih rendah setelah penambahan AKASHU Diesel pada Bio Solar',
    barWidthPct: 88,
  },
];
