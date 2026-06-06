
import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import GrowthTracker from './components/GrowthTracker';
import Vaccinations from './components/Vaccinations';
import MedicalAssistant from './components/MedicalAssistant';
import Consultations from './components/Consultations';
import Services from './components/Services';
import MyFiles from './components/MyFiles';
import { FirebaseProvider } from './components/FirebaseProvider';
import { LanguageProvider } from './components/LanguageContext';

const App: React.FC = () => {
  return (
    <LanguageProvider>
      <FirebaseProvider>
        <Router>
          <Layout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/growth" element={<GrowthTracker />} />
              <Route path="/vaccinations" element={<Vaccinations />} />
              <Route path="/assistant" element={<MedicalAssistant />} />
              <Route path="/history" element={<Consultations />} />
              <Route path="/services" element={<Services />} />
              <Route path="/files" element={<MyFiles />} />
            </Routes>
          </Layout>
        </Router>
      </FirebaseProvider>
    </LanguageProvider>
  );
};

export default App;
