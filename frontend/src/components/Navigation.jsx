import { useState } from 'react';
import './Navigation.css';

// Importar solo los componentes de PQR
import PQRForm from './pqr/PQRForm';
import PQRList from './pqr/PQRList';

const Navigation = () => {
  const [currentView, setCurrentView] = useState('pqr');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  const handleNavClick = (view) => {
    setCurrentView(view);
    closeSidebar(); // Cerrar sidebar en móvil al hacer clic
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'pqr':
        return <PQRForm />;
      case 'pqr-list':
        return <PQRList />;
      default:
        return <PQRForm />;
    }
  };

  return (
    <div className="app-container">
      {/* Mobile Header */}
      <div className="mobile-header">
        <button className="hamburger-btn" onClick={toggleSidebar}>
          <span className="hamburger-line"></span>
          <span className="hamburger-line"></span>
          <span className="hamburger-line"></span>
        </button>
        <div className="mobile-logo">
          <span className="logo-icon">📝</span>
          <span className="logo-text">PQR System</span>
        </div>
      </div>

      {/* Sidebar Overlay */}
      {sidebarOpen && <div className="sidebar-overlay" onClick={closeSidebar}></div>}

      <nav className={`main-nav ${sidebarOpen ? 'open' : ''}`}>
        <div className="nav-header">
          <div className="logo">
            <span className="logo-icon">📝</span>
            <span className="logo-text">PQR System</span>
          </div>
        </div>
        
        <div className="nav-menu">
          <div className="nav-section">
            <h3>📝 Sistema PQR</h3>
            <button 
              className={currentView === 'pqr' ? 'nav-item active' : 'nav-item'}
              onClick={() => handleNavClick('pqr')}
            >
              ✏️ Crear PQR
            </button>
            <button 
              className={currentView === 'pqr-list' ? 'nav-item active' : 'nav-item'}
              onClick={() => handleNavClick('pqr-list')}
            >
              📋 Ver PQRs
            </button>
          </div>
          
          <div className="nav-section">
            <div className="pqr-info-sidebar">
              <h4>Tipos de PQR:</h4>
              <div className="pqr-types">
                <div className="pqr-type">📝 <strong>Petición</strong><br/>Solicita información o servicios</div>
                <div className="pqr-type">😞 <strong>Queja</strong><br/>Expresa insatisfacción</div>
                <div className="pqr-type">📢 <strong>Reclamo</strong><br/>Solicita corrección de problemas</div>
                <div className="pqr-type">💡 <strong>Sugerencia</strong><br/>Propone mejoras</div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="main-content">
        {renderCurrentView()}
      </main>
    </div>
  );
};

export default Navigation;