import React from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import {
  FaRobot, FaChartLine, FaVideo, FaQrcode, FaCalendarAlt, FaBell,
  FaHeartbeat, FaUserMd, FaUserInjured, FaArrowRight
} from 'react-icons/fa';
import Header from '../components/layout/Header';
import './LandingPage.css';

const features = [
  { icon: <FaRobot />, title: 'AI Symptom Assessment', desc: 'Describe symptoms in plain language. The assistant asks follow-up questions and gives you a risk score.' },
  { icon: <FaChartLine />, title: 'Risk Assessment', desc: 'Severity is classified from low to emergency so you know how urgently to act.' },
  { icon: <FaVideo />, title: 'Video Consultations', desc: 'Join your scheduled appointment by video from your dashboard.' },
  { icon: <FaQrcode />, title: 'Medical Records', desc: 'Keep records in one place and share them with a doctor through a QR code.' },
  { icon: <FaCalendarAlt />, title: 'Appointment Booking', desc: 'Choose a doctor and a time. Assessment details are shared only with your consent.' },
  { icon: <FaBell />, title: 'Email Notifications', desc: 'Receive email updates about your appointments and family access requests.' }
];

const patientSteps = [
  'Describe your symptoms to the AI assistant',
  'Review your risk assessment',
  'Book an appointment with a doctor',
  'Join the video consultation'
];

const doctorSteps = [
  'Receive appointment requests with patient briefs',
  'Review the assessment shared with consent',
  'Conduct the video consultation',
  'Scan patient QR codes and manage fees'
];

const StepList = ({ steps }) => (
  <ol className="lp-steps">
    {steps.map((s) => <li key={s}>{s}</li>)}
  </ol>
);

const LandingPage = () => (
  <div className="lp">
    <Header />

    <main id="main-content">
      <section className="lp-hero" aria-labelledby="hero-title">
        <Container>
          <div className="lp-hero-content">
            <span className="lp-hero-badge">AI-assisted healthcare platform</span>
            <h1 id="hero-title" className="lp-hero-title">
              Understand your symptoms, then see the right doctor
            </h1>
            <p className="lp-hero-text">
              Describe how you feel, get a risk assessment, and book a video consultation
              with a qualified doctor, all in one place.
            </p>
            <div className="lp-hero-actions">
              <Button as={Link} to="/register" className="lp-btn-light">Get Started</Button>
              <Button as={Link} to="/about" className="lp-btn-outline">Learn More</Button>
            </div>
            <p className="lp-hero-note">
              AI output is decision support, not a diagnosis. In an emergency, call 112.
            </p>
          </div>
        </Container>
      </section>

      <section className="lp-section" aria-labelledby="features-title">
        <Container>
          <div className="lp-head">
            <h2 id="features-title">Features</h2>
            <p>Everything you need, from first symptom to follow-up.</p>
          </div>
          <Row className="g-4">
            {features.map((f) => (
              <Col md={6} lg={4} key={f.title}>
                <article className="lp-card">
                  <span className="lp-icon" aria-hidden="true">{f.icon}</span>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </article>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      <section className="lp-section lp-band" aria-labelledby="process-title">
        <Container>
          <div className="lp-head">
            <h2 id="process-title">How It Works</h2>
            <p>A short path for each role.</p>
          </div>
          <Row className="g-4">
            <Col md={6}>
              <div className="lp-card">
                <div className="lp-title-row">
                  <span className="lp-icon" aria-hidden="true"><FaUserInjured /></span>
                  <h3>For Patients</h3>
                </div>
                <StepList steps={patientSteps} />
              </div>
            </Col>
            <Col md={6}>
              <div className="lp-card">
                <div className="lp-title-row">
                  <span className="lp-icon" aria-hidden="true"><FaUserMd /></span>
                  <h3>For Doctors</h3>
                </div>
                <StepList steps={doctorSteps} />
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      <section className="lp-section" aria-labelledby="cta-title">
        <Container>
          <div className="lp-cta">
            <div>
              <h2 id="cta-title">Create your account</h2>
              <p>Register as a patient or a doctor to get started.</p>
            </div>
            <Button as={Link} to="/register" className="lp-btn-light">
              Create Account <FaArrowRight className="ms-2" aria-hidden="true" />
            </Button>
          </div>
        </Container>
      </section>
    </main>

    <footer className="lp-footer">
      <Container>
        <div className="lp-footer-row">
          <span className="lp-footer-brand">
            <FaHeartbeat aria-hidden="true" /> SymptomSync AI
          </span>
          <nav aria-label="Footer" className="lp-footer-nav">
            <Link to="/about">About</Link>
            <Link to="/login">Log in</Link>
            <Link to="/register">Register</Link>
          </nav>
        </div>
        <p className="lp-footer-note">
          &copy; {new Date().getFullYear()} SymptomSync AI. Decision support only; not a
          substitute for professional medical advice.
        </p>
      </Container>
    </footer>
  </div>
);

export default LandingPage;