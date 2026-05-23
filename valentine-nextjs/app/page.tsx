import HeroSection from '@/components/landing/HeroSection'
import UniversosSection from '@/components/landing/UniversosSection'
import ComoFuncionaSection from '@/components/landing/ComoFuncionaSection'
import DepoimentoSection from '@/components/landing/DepoimentoSection'
import FeaturesSection from '@/components/landing/FeaturesSection'
import DentroDoPresenteSection from '@/components/landing/DentroDoPresenteSection'
import EstilosDeAmorSection from '@/components/landing/EstilosDeAmorSection'
import HistoriasReaisSection from '@/components/landing/HistoriasReaisSection'
import FAQSection from '@/components/landing/FAQSection'
import CTAFinalSection from '@/components/landing/CTAFinalSection'
import Footer from '@/components/landing/Footer'

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <HeroSection />
      <UniversosSection />
      <ComoFuncionaSection />
      <DepoimentoSection />
      <FeaturesSection />
      <DentroDoPresenteSection />
      <EstilosDeAmorSection />
      <HistoriasReaisSection />
      <FAQSection />
      <CTAFinalSection />
      <Footer />
    </main>
  )
}
