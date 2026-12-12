import React, { useState } from 'react';
import { Container, Row, Col, Modal } from 'react-bootstrap';
import {
  FaRobot, FaUsers, FaVideo, FaFileMedical, FaChartLine, FaExternalLinkAlt,
  FaDollarSign, FaHospital, FaHandHoldingHeart, FaComments, FaQrcode,
  FaCalendarAlt, FaBell
} from 'react-icons/fa';
import Header from '../components/layout/Header';
import './AboutPage.css';

const marketResearch = [
  { icon: <FaChartLine />, title: 'Telemedicine Market', link: 'https://www.grandviewresearch.com/industry-analysis/telemedicine-industry', summary: 'Projected to reach about $285B by 2030, with strong double-digit annual growth.' },
  { icon: <FaRobot />, title: 'AI in Healthcare', link: 'https://www.marketsandmarkets.com/Market-Reports/artificial-intelligence-healthcare-market-54679303.html', summary: 'Growth in risk prediction, symptom triage and decision support systems.' },
  { icon: <FaHandHoldingHeart />, title: 'Elderly Care', link: 'https://www.who.int/news-room/fact-sheets/detail/ageing-and-health', summary: 'An ageing population increases the need for family-assisted digital health tools.' },
  { icon: <FaHospital />, title: 'Existing Platforms', link: 'https://www.practo.com', summary: 'Most platforms focus on booking and video. See how they compare on triage and family access.' }
];

const features = [
  { icon: <FaRobot />, title: 'AI Symptom Assessment', desc: 'A guided conversation analyses symptoms and produces a risk score as decision support.' },
  { icon: <FaComments />, title: 'Conversational Interface', desc: 'Describe symptoms in natural language and answer follow-up questions in chat.' },
  { icon: <FaFileMedical />, title: 'Medical Records', desc: 'Upload and organise records securely in one place.' },
  { icon: <FaQrcode />, title: 'QR Code Sharing', desc: 'Share records with doctors and family through a QR code or secure link.' },
  { icon: <FaCalendarAlt />, title: 'Risk-Based Booking', desc: 'Appointments are suggested based on the assessed risk level.' },
  { icon: <FaUsers />, title: 'Family Access', desc: 'Permission-based access so family members can help manage care.' },
  { icon: <FaBell />, title: 'Email Notifications', desc: 'Updates for appointments, assessments and family access requests.' },
  { icon: <FaVideo />, title: 'Video Consultations', desc: 'Doctor and patient meet by video from within the dashboard.' }
];

const businessModels = [
  { icon: <FaDollarSign />, title: 'Freemium Model', desc: 'Basic features free, advanced features premium.' },
  { icon: <FaHospital />, title: 'B2B Hospital SaaS', desc: 'Licensing for clinics and healthcare systems.' },
  { icon: <FaUsers />, title: 'Caregiver Premium', desc: 'Advanced family dashboard with alerts.' }
];

const AboutPage = () => {
  const [showArchitecture, setShowArchitecture] = useState(false);

  return (
    <div className="about-page">
      <Header />

      <main id="main-content">
        <section className="about-hero" aria-labelledby="about-title">
          <Container>
            <h1 id="about-title">SymptomSync AI</h1>
            <p>
              A telemedicine platform that combines AI symptom assessment, conversational
              guidance and family-centred care management, with secure record sharing and
              doctor consultations in one place.
            </p>
          </Container>
        </section>

        <Container className="py-5">
          <section className="mb-5" aria-labelledby="features-title">
            <h2 id="features-title" className="about-title">Core Features</h2>
            <Row className="g-4">
              {features.map((f) => (
                <Col sm={6} lg={3} key={f.title}>
                  <article className="about-card">
                    <span className="about-icon" aria-hidden="true">{f.icon}</span>
                    <h3>{f.title}</h3>
                    <p>{f.desc}</p>
                  </article>
                </Col>
              ))}
            </Row>
          </section>

          <section className="mb-5" aria-labelledby="arch-title">
            <h2 id="arch-title" className="about-title">System Architecture</h2>
            <button type="button" className="about-diagram" onClick={() => setShowArchitecture(true)}>
              <img src="/architecture-diagram.png" alt="SymptomSync AI system architecture" />
              <span>Select to view full size</span>
            </button>
          </section>

          <section className="mb-5" aria-labelledby="market-title">
            <h2 id="market-title" className="about-title">Market Research</h2>
            <Row className="g-4">
              {marketResearch.map((r) => (
                <Col sm={6} lg={3} key={r.title}>
                  <a href={r.link} target="_blank" rel="noreferrer" className="about-link">
                    <article className="about-card">
                      <span className="about-icon" aria-hidden="true">{r.icon}</span>
                      <h3>{r.title} <FaExternalLinkAlt className="about-ext" aria-label="opens in a new tab" /></h3>
                      <p>{r.summary}</p>
                    </article>
                  </a>
                </Col>
              ))}
            </Row>
          </section>

          <section aria-labelledby="business-title">
            <h2 id="business-title" className="about-title">Revenue Models</h2>
            <Row className="g-4">
              {businessModels.map((m) => (
                <Col md={4} key={m.title}>
                  <article className="about-card">
                    <span className="about-icon" aria-hidden="true">{m.icon}</span>
                    <h3>{m.title}</h3>
                    <p>{m.desc}</p>
                  </article>
                </Col>
              ))}
            </Row>
          </section>
        </Container>
      </main>

      <Modal show={showArchitecture} onHide={() => setShowArchitecture(false)} size="xl" centered>
        <Modal.Header closeButton>
          <Modal.Title>System Architecture</Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-0">
          <img src="/architecture-diagram.png" alt="Full system architecture diagram" style={{ width: '100%', height: 'auto' }} />
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default AboutPage;