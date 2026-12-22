export interface SiteConfig {
  brandName: string;
  tagline: string;
  brandAcronym: string;
  ownerName: string;
  ownerRole: string;
  whatsappDisplay: string;
  whatsappNumber: string; // International format without '+'
  lemigasCode: string;
  youtubeShortsUrl: string;
  youtubeEmbedUrl: string;
  logoPath: string;
  disclaimer: string;
}

export const SITE_CONFIG: SiteConfig = {
  brandName: 'AKASHU',
  tagline: 'Jagonya Rawat Mesin Tanpa Bongkar!',
  brandAcronym: 'Allah Kuasa Atas Segala Harapan Usaha',
  ownerName: 'Akashu Abu Ayyub',
  ownerRole: 'Distributor / Owner Resmi',
  whatsappDisplay: '081770406880',
  whatsappNumber: '6281770406880',
  lemigasCode: 'LEMIGAS No.82/BLM7 1/PK/08',
  youtubeShortsUrl: 'https://www.youtube.com/shorts/vZYxUQx0kMg?si=jW7DiPgZ0xhmj5SH',
  youtubeEmbedUrl: 'https://www.youtube.com/embed/vZYxUQx0kMg',
  logoPath: '/assets/aistudio/1000101560_7de89640.jpg',
  disclaimer:
    'Informasi manfaat dan performa produk pada website ini disusun berdasarkan materi informasi produk AKASHU. Hasil penggunaan dapat berbeda sesuai kondisi kendaraan, jenis bahan bakar, kondisi mesin, dan cara penggunaan. Ikuti petunjuk pemakaian pada kemasan produk.',
};
