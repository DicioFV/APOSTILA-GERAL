// ========================================
// APP PRINCIPAL — APOSTILA IA PREMIUM
// Componente raiz que gerencia as telas
// ========================================

import { AppProvider, useApp } from '@/context/AppContext';
import HomePage from '@/components/HomePage';
import UploadArea from '@/components/UploadArea';
import AnalysisReport from '@/components/AnalysisReport';
import ConfigPanel from '@/components/ConfigPanel';
import PreviewPage from '@/components/PreviewPage';
import ModelsPage from '@/components/ModelsPage';

function AppContent() {
  const { state } = useApp();

  switch (state.currentStep) {
    case 'home':
      return <HomePage />;
    case 'upload':
      return <UploadArea />;
    case 'analysis':
      return <AnalysisReport />;
    case 'config':
      return <ConfigPanel />;
    case 'preview':
    case 'editor':
    case 'export':
      return <PreviewPage />;
    case 'models':
      return <ModelsPage />;
    default:
      return <HomePage />;
  }
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
