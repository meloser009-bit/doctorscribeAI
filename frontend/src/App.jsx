import React, { useState } from 'react';
import './App.css';
import LoginScreen from './components/LoginScreen';
import ChatWindow from './components/ChatWindow';
import TriageCard from './components/TriageCard';
import SymptomsCard from './components/SymptomsCard';
import MissingInfoCard from './components/MissingInfoCard';
import SummaryCard from './components/SummaryCard';

// Retrieve the backend URL from environment variables
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [patientName, setPatientName] = useState("");
  const [isConsultationActive, setIsConsultationActive] = useState(false);
  const [activeConsultationId, setActiveConsultationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [insights, setInsights] = useState({
    priority: "Routine",
    symptoms: [],
    missingInformation: [],
    summary: "Awaiting consultation startup...",
    soapNote: null
  });

  const handleLoginSuccess = (name) => {
    setPatientName(name);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setIsConsultationActive(false);
    setActiveConsultationId(null);
    setPatientName("");
    setMessages([]);
    setInsights({
      priority: "Routine",
      symptoms: [],
      missingInformation: [],
      summary: "Awaiting consultation startup...",
      soapNote: null
    });
  };

  const startConsultation = async () => {
    try {
      // Uses the dynamic API_URL
      const response = await fetch(`${API_URL}/api/consultation/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const initData = await response.json();
      
      setActiveConsultationId(initData.consultation_id);
      setIsConsultationActive(true);
      setMessages([{ sender: 'agent', text: `Hello ${patientName}, please tell me what symptoms you are experiencing today.`, time: 'Now' }]);
      setInsights({
        priority: "Routine",
        symptoms: [],
        missingInformation: ["Symptom details", "Duration"],
        summary: "Consultation started. Awaiting patient description...",
        soapNote: null
      });
    } catch (err) {
      console.error("Failed to initialize session on backend startup:", err);
    }
  };

  const handleSendMessage = async (text) => {
    if (!text.trim() || !isConsultationActive || !activeConsultationId) return;

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages(prev => [...prev, { sender: 'patient', text, time: timestamp }]);

    try {
      // Uses the dynamic API_URL
      const response = await fetch(`${API_URL}/api/patient/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          consultation_id: activeConsultationId, 
          message: text 
        })
      });
      const data = await response.json();
      
      if (data.followupQuestion) {
        setMessages(prev => [...prev, { sender: 'agent', text: data.followupQuestion, time: timestamp }]);
      }
      
      let parsedPriority = "Routine";
      if (data.priority) {
        if (typeof data.priority === 'string') {
          parsedPriority = data.priority;
        } else if (data.priority.priority) {
          parsedPriority = data.priority.priority;
        } else if (data.priority.level) {
          parsedPriority = data.priority.level;
        }
      }

      setInsights({
        priority: parsedPriority, 
        symptoms: data.clinicalData?.symptoms || data.symptoms || [],  
        missingInformation: data.missingInformation || [],
        summary: data.summary || "",
        soapNote: null
      });
    } catch (err) {
      console.error("Transmission error between client and backend server:", err);
    }
  };

  const endConsultation = async () => {
    if (!activeConsultationId) return;
    
    try {
      // Uses the dynamic API_URL
      const response = await fetch(`${API_URL}/api/consultation/end`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ consultation_id: activeConsultationId })
      });
      const data = await response.json();
      
      let parsedPriority = "Routine";
      if (data.priority) {
        if (typeof data.priority === 'string') {
          parsedPriority = data.priority;
        } else if (data.priority.priority) {
          parsedPriority = data.priority.priority;
        } else if (data.priority.level) {
          parsedPriority = data.priority.level;
        }
      }

      setInsights({
        priority: parsedPriority,
        symptoms: data.clinicalData?.symptoms || data.symptoms || [],
        missingInformation: data.missingInformation || [],
        summary: data.summary || "",
        soapNote: data.soapNote
      });
      
      setIsConsultationActive(false);
    } catch (err) {
      console.error("Error finalizing consultation record pipeline:", err);
      setIsConsultationActive(false);
    }
  };

  if (!isAuthenticated) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-title-area">
          <span className="header-logo">Doctor's Scribe</span>
          <span className="header-divider">|</span>
          <span className="session-badge">👤 Session: {patientName}</span>
        </div>
        <div className="header-actions">
          <button onClick={startConsultation} disabled={isConsultationActive} className="btn btn-primary">
            Start Consultation
          </button>
          <button onClick={endConsultation} disabled={!isConsultationActive} className="btn btn-danger-outline">
            End Consultation
          </button>
          <button onClick={handleLogout} className="btn-logout">Logout</button>
        </div>
      </header>

      <main className="workspace-layout">
        <section className="chat-panel-wrapper">
          <ChatWindow messages={messages} onSendMessage={handleSendMessage} isActive={isConsultationActive} />
        </section>
        <section className="insights-panel-wrapper">
          <div className="insights-grid-top">
            <TriageCard priority={insights.priority} />
            <SymptomsCard symptoms={insights.symptoms} />
          </div>
          <div className="insights-grid-bottom">
            <MissingInfoCard list={insights.missingInformation} />
            <SummaryCard summary={insights.summary} soapNote={insights.soapNote} />
          </div>
        </section>
      </main>
    </div>
  );
}