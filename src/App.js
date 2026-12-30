import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Topbar from "./scenes/global/Topbar";
import Sidebar from "./scenes/global/Sidebar";
import Dashboard from "./scenes/dashboard";
import Team from "./scenes/team";
import Invoices from "./scenes/invoices";
import Contacts from "./scenes/contacts";
import FAQ from "./scenes/faq";
import Item from "./scenes/item";
import Calendar from "./scenes/calendar";
import Bar from "./scenes/bar";
import Line from "./scenes/line";
import Pie from "./scenes/pie";
import Geography from "./scenes/geography";
import LoginRegister from "./scenes/auth/LoginRegister";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { ColorModeContext, useMode } from "./theme";
import { LanguageProvider } from "./scenes/context/LanguageContext";
import { SearchProvider } from "./scenes/context/SearchContext";
import { AuthProvider, useAuth } from "./scenes/auth/AuthContext";

function AppContent() {
  const [theme, colorMode] = useMode();
  const [isSidebar, setIsSidebar] = useState(true);
  const { user } = useAuth(); // Get user from AuthContext

  return (
    <ColorModeContext.Provider value={colorMode}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <div className="app">
          {/* Show Sidebar only if logged in */}
          {user && <Sidebar isSidebar={isSidebar} user={user} />}
          <main className="content" style={{ overflowY: "auto" }}>
            {/* Show Topbar only if logged in */}
            {user && <Topbar setIsSidebar={setIsSidebar} />}
            <Routes>
              {/* Public route */}
              <Route
                path="/login"
                element={!user ? <LoginRegister /> : <Navigate to="/" replace />}
              />

              {/* Protected routes */}
              <Route
                path="/"
                element={user ? <Dashboard /> : <Navigate to="/login" replace />}
              />
              <Route
                path="/team"
                element={user ? <Team /> : <Navigate to="/login" replace />}
              />
              <Route
                path="/contacts"
                element={user ? <Contacts /> : <Navigate to="/login" replace />}
              />
              <Route
                path="/invoices"
                element={user ? <Invoices /> : <Navigate to="/login" replace />}
              />
              <Route
                path="/calendar"
                element={user ? <Calendar /> : <Navigate to="/login" replace />}
              />
              <Route
                path="/faq"
                element={user ? <FAQ /> : <Navigate to="/login" replace />}
              />
              <Route
                path="/item"
                element={user ? <Item /> : <Navigate to="/" replace />}
              />
              <Route
                path="/bar"
                element={user ? <Bar /> : <Navigate to="/login" replace />}
              />
              <Route
                path="/pie"
                element={user ? <Pie /> : <Navigate to="/login" replace />}
              />
              <Route
                path="/line"
                element={user ? <Line /> : <Navigate to="/login" replace />}
              />
              <Route
                path="/geography"
                element={user ? <Geography /> : <Navigate to="/login" replace />}
              />

                {/* Redirect any unknown route */}
              <Route
                path="*"
                element={<Navigate to={user ? "/" : "/login"} replace />}
              />
            </Routes>
          </main>
        </div>
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
}

function App() {
  return (
    <AuthProvider>
      <SearchProvider>
        <LanguageProvider>
          <AppContent />
        </LanguageProvider>
      </SearchProvider>
    </AuthProvider>
  );
}

export default App;
