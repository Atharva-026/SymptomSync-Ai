import React from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import {
  FaRobot, FaVideo, FaQrcode, FaCalendarAlt, FaUserFriends, FaFileInvoice,
  FaHeartbeat, FaUserMd, FaUserInjured, FaArrowRight, FaShieldAlt
} from 'react-icons/fa';
import Header from '../components/layout/Header';
import './LandingPage.css';

const features = [
  {
    icon: <FaRobot aria-hidden="true" />,
    title: 'AI symptom assessment',
    desc: 'Describe symptoms in plain language. The assistant asks follow-up questions and returns a risk score to help you decide what to do next.'
  },
  {
    icon: <FaCalendarAlt aria-hidden="true" />,
    title: 'Appointment booking',
    desc: 'Find a doctor, choose a time and book. Email notifications keep you updated, and assessment details are shared with the doctor only with your consent.'
  },
  {
    icon: <FaVideo aria-hidden="true" />,
    title: 'Video consultations',
    desc: 'Join your scheduled appointment by video directly from your dashboard.'
  },
  {
    icon: <FaQrcode aria-hidden="true" />,
    title: 'Medical records and QR sharing',
    desc: 'Upload records in one place and share them with a doctor through a QR code or a secure link.'
  },
  {
    icon: <FaUserFriends aria-hidden="true" />,
    title: 'Family access',
    desc: 'Invite family members to help manage a patient\u2019s care, with permissions set for each person.'
  },
  {
    icon: <FaFileInvoice aria-hidden="true" />,
    title: 'Billing and invoices',
    desc: 'Patients see and pay invoices. Doctors track earnings and manage their consultation fees.'
  }
];

const patientSteps = [
  'Describe your symptoms to the AI assistant',
  'Review your risk assessment and recommendations',
  'Book an appointment with a doctor',
  'Join the video consultation'
];

const doctorSteps = [
  'Receive appointment requests with patient briefs',
  'Review the assessment shared with consent',
  'Hold the video consultation',
  'Scan patient QR codes and manage fees and earnings'
];

const StepList = ({ steps }) => (
  <ol className="lp-steps">
    {steps.map((step) => (
      <li key={step}>{step}</li>
    ))}
  </ol>
);

const LandingPage = () => {
  return (
    <div className="lp">
      <Header />

      <main id="main-content">
        {/* Hero */}
        <section className="lp-hero" aria-labelledby="hero-title">
          <Container>
            <Row className="align-items-center g-5">
              <Col lg={7}>
                <span className="ss-eyebrow">Symptom guidance, consultations and records</span>
                <h1 id="hero-title" className="lp-hero-title">
                  Understand your symptoms, then see the right doctor.
                </h1>
                <p className="lp-hero-text">
                  SymptomSync AI brings an AI symptom assistant, appointment booking, video
                  consultations and medical records together for patients, doctors and family
                  caregivers.
                </p>
                <div className="lp-hero-actions">
                  <Button as={Link} to="/register" variant="primary" size="lg">
                    Create an account
                  </Button>
                  <Button as={Link} to="/about" variant="outline-secondary" size="lg">
                    Learn more
                  </Button>
                </div>
                <p className="lp-hero-note">
                  <FaShieldAlt aria-hidden="true" />
                  <span>
                    AI output is decision support, not a diagnosis. In an emergency, call 112.
                  </span>
                </p>
              </Col>

              <Col lg={5}>
                <div className="lp-audience" role="list" aria-label="Who SymptomSync AI is for">
                  <div className="lp-audience-item" role="listitem">
                    <span className="ss-icon-tile"><FaUserInjured aria-hidden="true" /></span>
                    <div>
                      <h2 className="lp-audience-title">Patients</h2>
                      <p>Check symptoms, book visits and keep records in one place.</p>
                    </div>
                  </div>
                  <div className="lp-audience-item" role="listitem">
                    <span className="ss-icon-tile"><FaUserMd aria-hidden="true" /></span>
                    <div>
                      <h2 className="lp-audience-title">Doctors</h2>
                      <p>Manage appointments, review patient briefs and run consultations.</p>
                    </div>
                  </div>
                  <div className="lp-audience-item" role="listitem">
                    <span className="ss-icon-tile"><FaUserFriends aria-hidden="true" /></span>
                    <div>
                      <h2 className="lp-audience-title">Family caregivers</h2>
                      <p>Help manage a relative&rsquo;s care with access they have approved.</p>
                    </div>
                  </div>
                </div>
              </Col>
            </Row>
          </Container>
        </section>

        {/* Features */}
        <section className="lp-section" aria-labelledby="features-title">
          <Container>
            <div className="lp-section-head">
              <h2 id="features-title">What you can do</h2>
              <p>Everything below is available from your account after you register.</p>
            </div>
            <Row className="g-4">
              {features.map((feature) => (
                <Col md={6} lg={4} key={feature.title}>
                  <article className="lp-card">
                    <span className="ss-icon-tile">{feature.icon}</span>
                    <h3>{feature.title}</h3>
                    <p>{feature.desc}</p>
                  </article>
                </Col>
              ))}
            </Row>
          </Container>
        </section>

        {/* How it works */}
        <section className="lp-section lp-section-band" aria-labelledby="process-title">
          <Container>
            <div className="lp-section-head">
              <h2 id="process-title">How it works</h2>
              <p>A short path for each role.</p>
            </div>
            <Row className="g-4">
              <Col md={6}>
                <div className="lp-card lp-card-steps">
                  <div className="lp-card-title-row">
                    <span className="ss-icon-tile"><FaUserInjured aria-hidden="true" /></span>
                    <h3>For patients</h3>
                  </div>
                  <StepList steps={patientSteps} />
                </div>
              </Col>
              <Col md={6}>
                <div className="lp-card lp-card-steps">
                  <div className="lp-card-title-row">
                    <span className="ss-icon-tile"><FaUserMd aria-hidden="true" /></span>
                    <h3>For doctors</h3>
                  </div>
                  <StepList steps={doctorSteps} />
                </div>
              </Col>
            </Row>
          </Container>
        </section>

        {/* Call to action */}
        <section className="lp-section" aria-labelledby="cta-title">
          <Container>
            <div className="lp-cta">
              <div>
                <h2 id="cta-title">Create your account</h2>
                <p>Register as a patient or a doctor to get started. Already registered? Log in to continue.</p>
              </div>
              <div className="lp-cta-actions">
                <Button as={Link} to="/register" variant="primary" size="lg">
                  Create an account <FaArrowRight className="ms-2" aria-hidden="true" />
                </Button>
                <Button as={Link} to="/login" variant="outline-secondary" size="lg">
                  Log in
                </Button>
              </div>
            </div>
          </Container>
        </section>
      </main>

      <footer className="lp-footer">
        <Container>
          <div className="lp-footer-row">
            <div>
              <span className="ss-brand">
                <span className="ss-brand-mark" aria-hidden="true"><FaHeartbeat /></span>
                SymptomSync AI
              </span>
              <p className="lp-footer-copy">&copy; {new Date().getFullYear()} SymptomSync AI</p>
            </div>
            <nav aria-label="Footer" className="lp-footer-nav">
              <Link to="/about">About</Link>
              <Link to="/login">Log in</Link>
              <Link to="/register">Register</Link>
            </nav>
          </div>
          <p className="lp-footer-disclaimer">
            SymptomSync AI provides decision support and is not a substitute for professional
            medical advice, diagnosis or treatment.
          </p>
        </Container>
      </footer>
    </div>
  );
};

export default LandingPage;
