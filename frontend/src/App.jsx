import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/UI/Navbar';
import LandingPage from './pages/LandingPage';
import TimelinePage from './pages/TimelinePage';
import CreatorDetailPage from './pages/CreatorDetailPage';

function App() {
  return (
    <div className="app">
      <Navbar />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/timeline" element={<TimelinePage />} />
        <Route path="/creator/:id" element={<CreatorDetailPage />} />
      </Routes>
    </div>
  );
}

export default App;
