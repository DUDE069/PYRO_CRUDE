/**
 * src/App.tsx
 * Main application component with routing and providers.
 * 3-view minimalist architecture: Simulator (/), Science (/science), Report (/report).
 * Legacy routes redirected to new views.
 */

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { SimulationProvider } from "./context/SimulationContext";
import { Layout } from "./components/Layout";
import { SimulatorView } from "./components/SimulatorView";
import { ScienceView } from "./components/ScienceView";
import { ReportView } from "./components/ReportView";
import "./index.css";

function App() {
  return (
    <ThemeProvider>
      <SimulationProvider>
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<SimulatorView />} />
              <Route path="/scada" element={<Navigate to="/" replace />} />
              <Route path="/subsystems" element={<Navigate to="/science" replace />} />
              <Route path="/distillation" element={<Navigate to="/science" replace />} />
              <Route path="/evidence" element={<Navigate to="/science" replace />} />
              <Route path="/writeup" element={<Navigate to="/report" replace />} />
              <Route path="/science" element={<ScienceView />} />
              <Route path="/report" element={<ReportView />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </SimulationProvider>
    </ThemeProvider>
  );
}

export default App;