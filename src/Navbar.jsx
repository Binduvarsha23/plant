import React, { useState, useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHome, faCamera, faCloudSun, faBars } from '@fortawesome/free-solid-svg-icons';
import Shepherd from 'shepherd.js';
import 'shepherd.js/dist/css/shepherd.css';
import { Link } from 'react-router-dom';
import Mlcode from './Mlcode'; 
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min';

function Navbar() {
  const [showModal, setShowModal] = useState(false);
  const [predictionData, setPredictionData] = useState(null);
  const tourStarted = useRef(false);
  const navbarRef = useRef(null);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    if (!tourStarted.current) {
      startTour();
      tourStarted.current = true;
    }
  }, []);

  const startTour = () => {
    const navbar = navbarRef.current;
    if (navbar) {
      navbar.classList.add('show'); // Force-expand navbar when tour starts
    }

    const tour = new Shepherd.Tour({
      useModalOverlay: true,
      defaultStepOptions: {
        classes: 'shepherd-theme-arrows',
        scrollTo: true,
        cancelIcon: {
          enabled: true
        },
      }
    });

    tour.addStep({
      id: 'scan-plant',
      text: 'Click here to upload a plant image and check its health status.',
      attachTo: { element: '.nav-camera', on: 'bottom' },
      waitForElement: '.nav-camera',
      buttons: [{ text: 'Next', action: tour.next }]
    });

    tour.addStep({
      id: 'nav-home',
      text: 'Click here to return to the homepage.',
      attachTo: { element: '.nav-home', on: 'bottom' },
      waitForElement: '.nav-home',
      buttons: [{ text: 'Next', action: tour.next }]
    });

    tour.addStep({
      id: 'weather-info',
      text: 'Click here to check AI-powered weather recommendations for farming.',
      attachTo: { element: '.nav-weather', on: 'bottom' },
      waitForElement: '.nav-weather',
      buttons: [{ text: 'Next', action: tour.next }]
    });

    tour.addStep({
      id: 'language-selector',
      text: 'Use this to change the language of the website.',
      attachTo: { element: '#google_translate_element', on: 'bottom' },
      waitForElement: '#google_translate_element',
      buttons: [{ text: 'Finish', action: () => { 
        tour.complete();
      }}]
    });

    tour.start();
  };

  const toggleNavbar = () => {
    setIsExpanded(!isExpanded);
  };

  const openModal = () => {
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
  };

  const handlePrediction = (data) => {
    setPredictionData(data);
    openModal();
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-light">
      <div className="container-fluid">
        <h1 className="me-5 notranslate" data-translate="true">AI Help Farmers</h1>

        <button 
          className="navbar-toggler" 
          type="button" 
          onClick={toggleNavbar}
          aria-expanded={isExpanded ? "true" : "false"}
          aria-label="Toggle navigation"
        >
          <FontAwesomeIcon icon={faBars} />
        </button>

        <div className={`collapse navbar-collapse ${isExpanded ? 'show' : ''}`} id="navbarSupportedContent" ref={navbarRef}>
          <form className="d-flex me-auto mt-2 mt-lg-0" role="search">
            <button 
              className="btn btn-outline-success ms-2 nav-camera" 
              type="button" 
              title="Upload a plant image for health analysis"
              onClick={openModal}
            >
              <FontAwesomeIcon icon={faCamera} />
            </button>
          </form>

          <ul className="navbar-nav ms-auto gap-3">
            <li className="nav-item">
              <Link className="nav-link active" to="/" title="Go to homepage">
                <FontAwesomeIcon icon={faHome} />
                <span className='nav-home'> Home</span>
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link active" to="/weather" title="View weather updates">
                <FontAwesomeIcon icon={faCloudSun} />
                <span className='nav-weather'> Weather Recommendations</span>
              </Link>
            </li>
          </ul>
          <div id="google_translate_element" className="ms-3"></div>
        </div>
      </div>

      {showModal && (
        <div className="modal show d-flex" style={{ display: 'flex' }}>
          <div className="modal-content">
            <Mlcode onPrediction={handlePrediction} />
            <button className="btn btn-danger" onClick={closeModal}>Close</button>
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
