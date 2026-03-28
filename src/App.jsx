import { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useSessionStore } from './store/sessionStore';
import Nav from './components/Nav';
import TabNav from './components/TabNav';
import Hero from './components/Hero';
import LanguagePicker from './components/LanguagePicker';
import LearnTab from './components/learn/LearnTab';
import TryTab from './components/try/TryTab';
import CompeteTab from './components/compete/CompeteTab';

function App() {
  const { sourceLang, targetLang, activeTab } = useSessionStore();
  const isLanguagePicked = sourceLang && targetLang;
  const [showPickerManual, setShowPickerManual] = useState(false);
  const showPicker = !isLanguagePicked || showPickerManual;
  const setShowPicker = setShowPickerManual;

  return (
    <div className="min-h-screen bg-black">
      <Nav />
      {isLanguagePicked && <TabNav />}

      {!isLanguagePicked && (
        <Hero onOpenPicker={() => setShowPicker(true)} />
      )}

      {isLanguagePicked && (
        <div className="pt-[140px] min-h-screen">
          <AnimatePresence mode="wait">
            {activeTab === 'learn' && <LearnTab key="learn" />}
            {activeTab === 'try' && <TryTab key="try" />}
            {activeTab === 'compete' && <CompeteTab key="compete" />}
          </AnimatePresence>
        </div>
      )}

      <AnimatePresence>
        {showPicker && <LanguagePicker onClose={() => setShowPicker(false)} />}
      </AnimatePresence>
    </div>
  );
}

export default App;
