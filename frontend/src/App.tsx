import { BrowserRouter, NavLink, Route, Routes } from "react-router-dom";
import "./App.css"; // We will create this file next

// Import your pages
import BuildingConsumption from "./pages/BuildingConsumption";
import MeterDetails from "./pages/MeterDetails";
import MetersList from "./pages/MetersList";

function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        {/* Navigation Bar */}
        <nav className="navbar">
          <div className="nav-brand">
            <span className="brand-icon">⚡</span> Enersee Dashboard
          </div>
          <div className="nav-links">
            <NavLink
              to="/meters"
              className={({ isActive }) =>
                isActive ? "nav-item active" : "nav-item"
              }
            >
              Meters List
            </NavLink>
            <NavLink
              to="/buildings"
              className={({ isActive }) =>
                isActive ? "nav-item active" : "nav-item"
              }
            >
              Building Totals
            </NavLink>
          </div>
        </nav>

        {/* Main Content Area */}
        <main className="main-container">
          <Routes>
            <Route path="/" element={<MetersList />} />
            <Route path="/meters" element={<MetersList />} />
            <Route path="/meter/:id" element={<MeterDetails />} />
            <Route path="/buildings" element={<BuildingConsumption />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
