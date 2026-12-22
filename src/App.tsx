import { useCallback, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLoginModal } from './components/AdminLoginModal';
import { AgencySection } from './components/AgencySection';
import { CategorySection } from './components/CategorySection';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { LabResultsSection } from './components/LabResultsSection';
import { Navbar } from './components/Navbar';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ProductSliderSection } from './components/ProductSliderSection';
import { ShippingSection } from './components/ShippingSection';
import { SplashLoader } from './components/SplashLoader';
import { VideoAndCalculatorSection } from './components/VideoAndCalculatorSection';
import { WhyChooseSection } from './components/WhyChooseSection';
import { AppProvider, useAppContext } from './context/AppContext';
import type { FuelCategory, ProductItem } from './data/products';

function StorefrontShell() {
  const { products } = useAppContext();
  const [activeFilter, setActiveFilter] = useState<'all' | FuelCategory>('all');
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [showSplash, setShowSplash] = useState(() => {
    if (typeof window === 'undefined') return true;
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') !== '1';
  });

  const handleSplashDone = useCallback(() => {
    setShowSplash(false);
  }, []);

  const handleSelectCategory = (category: FuelCategory) => {
    setActiveFilter(category);
    const section = document.getElementById('produk');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#102A56] transition-colors duration-200 dark:bg-[#091224] dark:text-slate-100">
      {showSplash && <SplashLoader durationMs={3500} onComplete={handleSplashDone} />}

      <Navbar />

      <main>
        <HeroSection products={products} onSelectProduct={setSelectedProduct} />

        <CategorySection onSelectCategory={handleSelectCategory} />

        <ProductSliderSection
          products={products}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          onSelectProduct={setSelectedProduct}
        />

        <WhyChooseSection />

        <LabResultsSection />

        <VideoAndCalculatorSection
          products={products}
          onSelectProduct={setSelectedProduct}
        />

        <ShippingSection />

        <AgencySection />
      </main>

      <Footer />

      <FloatingWhatsApp />

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

      <AdminLoginModal />

      <AdminDashboard />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <StorefrontShell />
    </AppProvider>
  );
}
