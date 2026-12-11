import React, { useState } from 'react';
import { Container, Row, Col, Modal, Button } from 'react-bootstrap';
import {
  FaRobot, FaUserFriends, FaVideo, FaFileMedical, FaShieldAlt,
  FaComments, FaQrcode, FaCalendarAlt, FaBell, FaExpand
} from 'react-icons/fa';
import Header from '../components/layout/Header';
import './AboutPage.css';

const features = [
  {
    icon: <FaRobot aria-hidden="true" />,
    title: 'AI symptom assessment',
    desc: 'Symptoms are analysed through a guided conversation, producing a risk score and recommendations intended as decision support.'
  },
  {
    icon: <FaComments aria-hidden="true" />,
    title: 'Conversational interface',
    desc: 'Patients describe symptoms in their own words and answer follow-up questions in a chat.'
  },
  {
    icon: <FaFileMedical aria-hidden="true" />,
    title: 'Medical records',
    desc: 'Patients upload and organise their medical records in one place.'
  },
  {
    icon: <FaQrcode aria-hidden="true" />,
    title: 'QR and link sharing',
    desc: 'Records can be shared with doctors and family through a QR code or a tokenised link.'
  },
  {
    icon: <FaCalendarAlt aria-hidden="true" />,
    title: 'Appointments',
    desc: 'Patients book consultations with doctors, and doctors manage their appointment queue.'
  },
  {
    icon: <FaUserFriends aria-hidden="true" />,
    title: 'Family access',
    desc: 'Family members can be invited to help manage a patient\u2019s care, with permissions set per person.'
  },
  {
    icon: <FaBell aria-hidden="true" />,
    title: 'Email notifications',
    desc: 'Email updates for appointments and family access requests.'
  },
  {
    icon: <FaVideo aria-hidden="true" />,
    title: 'Video consultations',
    desc: 'Patients and doctors meet by video from within the dashboard.'
  }
];

const AboutPage = () => {
  const [showArchitecture, setShowArchitecture] = useState(false);

  return (
    <div className="about-page">
      <Header />

      <main id="main-content">
        <section className="about-hero" aria-labelledby="about-title">
          <Container>
            <span className="ss-eyebrow">About</span>
            <h1 id="about-title">A single place for symptoms, consultations and records</h1>
            <p>
              SymptomSync AI is a healthcare platform for patients, doctors and family
              caregivers. It combines an AI symptom assistant, appointment booking, video
              consultations, medical records and family access.
            </p>
          </Container>
        </section>

        <section className="about-section" aria-labelledby="features-title">
          <Container>
            <h2 id="features-title" className="about-heading">Features</h2>
            <Row className="g-4">
              {features.map((feature) => (
                <Col sm={6} lg={3} key={feature.title}>
                  <article className="about-card">
                    <span className="ss-icon-tile">{feature.icon}</span>
                    <h3>{feature.title}</h3>
                    <p>{feature.desc}</p>
                  </article>
                </Col>
              ))}
            </Row>
          </Container>
        </section>

        <section className="about-section about-band" aria-labelledby="safety-title">
          <Container>
            <Row className="g-4 align-items-start">
              <Col lg={4}>
                <h2 id="safety-title" className="about-heading mb-2">Safety and privacy</h2>
                <p className="text-muted mb-0">
                  How the platform treats AI output and patient data.
                </p>
              </Col>
              <Col lg={8}>
                <ul className="about-list">
                  <li>
                    <FaShieldAlt aria-hidden="true" />
                    <span>
                      <strong>Decision support, not diagnosis.</strong> AI output helps people
                      decide what to do next. It does not replace a doctor.
                    </span>
                  </li>
                  <li>
                    <FaShieldAlt aria-hidden="true" />
                    <span>
                      <strong>Consent-based sharing.</strong> Assessment briefs and records are
                      shared with a doctor or family member only with the patient&rsquo;s consent.
                    </span>
                  </li>
                  <li>
                    <FaShieldAlt aria-hidden="true" />
                    <span>
                      <strong>In an emergency, call 112.</strong> Do not wait for an online
                      assessment or appointment.
                    </span>
                  </li>
                </ul>
              </Col>
            </Row>
          </Container>
        </section>

        <section className="about-section" aria-labelledby="architecture-title">
          <Container>
            <h2 id="architecture-title" className="about-heading">System architecture</h2>
            <p className="text-muted mb-3">
              The diagram shows how the frontend, backend services and data stores fit together.
            </p>
            <div className="about-diagram">
              <img src="/architecture-diagram.png" alt="SymptomSync AI system architecture diagram" />
              <Button
                variant="outline-secondary"
                size="sm"
                className="about-diagram-btn"
                onClick={() => setShowArchitecture(true)}
              >
                <FaExpand className="me-2" aria-hidden="true" />
                View full size
              </Button>
            </div>
          </Container>
        </section>
      </main>

      <Modal show={showArchitecture} onHide={() => setShowArchitecture(false)} size="xl" centered>
        <Modal.Header closeButton>
          <Modal.Title>System architecture</Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-0">
          <img
            src="/architecture-diagram.png"
            alt="Full system architecture diagram"
            style={{ width: '100%', height: 'auto' }}
          />
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default AboutPage;
