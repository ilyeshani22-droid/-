
import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import GrowthTracker from './components/GrowthTracker';
import Vaccinations from './components/Vaccinations';
import MedicalAssistant from './components/MedicalAssistant';
import Consultations from './components/Consultations';

const App: React.FC = () => {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/growth" element={<GrowthTracker />} />
          <Route path="/vaccinations" element={<Vaccinations />} />
          <Route path="/assistant" element={<MedicalAssistant />} />
          <Route path="/history" element={<Consultations />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;
