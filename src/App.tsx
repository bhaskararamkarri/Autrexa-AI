/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import Navbar from './components/Navbar';
import Home from './pages/Home';
import AgentDetail from './pages/AgentDetail';
import ClientOnboarding from './pages/ClientOnboarding';
import AgencyPortal from './pages/AgencyPortal';
import ClientDashboard from './pages/ClientDashboard';
import Footer from './components/Footer';
import SmoothScroll from './components/SmoothScroll';
import ScrollHandler from './components/ScrollHandler';
import ChatWidget from './components/ChatWidget';
import CustomCursor from './components/CustomCursor';
import { Routes, Route } from 'react-router-dom';

import { ThemeProvider } from './context/ThemeContext';

export default function App() {
  return (
    <ThemeProvider>
      <SmoothScroll>
        <ScrollHandler />
        <CustomCursor />
        <div className="bg-background-app min-h-screen text-text-app font-sans selection:bg-indigo-500 selection:text-white transition-colors duration-300">
          <Navbar />
          
          <main className="max-w-full overflow-hidden">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/agent/:id" element={<AgentDetail />} />
              <Route path="/onboarding" element={<ClientOnboarding />} />
              <Route path="/agency" element={<AgencyPortal />} />
              <Route path="/dashboard" element={<ClientDashboard />} />
            </Routes>
          </main>

          <Footer />
          <ChatWidget />
        </div>
      </SmoothScroll>
    </ThemeProvider>
  );
}

