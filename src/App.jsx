import { BrowserRouter, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import About from "./pages/About";
import Home from "./pages/Home";
import Results from "./pages/Results";
import Insights from "./pages/Insights";
import Footer from "./components/Footer";
import { ToastProvider } from "./components/ToastProvider";
import { AnalysisStoreProvider } from "./components/AnalysisStore";
import "./styles/animations.css";

function App() {
  return (
    <ToastProvider>
      <AnalysisStoreProvider>
        <BrowserRouter>
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/results" element={<Results />} />
            <Route path="/insights" element={<Insights />} />
            <Route path="/about" element={<About />} />
          </Routes>
          <Footer />
        </BrowserRouter>
      </AnalysisStoreProvider>
    </ToastProvider>
  );
}

export default App;
