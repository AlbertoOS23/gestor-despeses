import React from "react";
import ReactDOM from "react-dom/client"
import { BrowserRouter, Routes, Route } from "react-router-dom"
import { AuthProvider } from "./auth/AuthProvider";
import ProtectedRoute from "./auth/ProtectedRoute";
import Login from "./pages/Login.jsx"
import Registre from "./pages/Registre"
import PaginaPrincipal from "./pages/PaginaPrincipal";
import DetalleProyecto from "./pages/DetalleProyecto.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login/>}/>
        <Route path="/registre" element={<Registre/>}/>
        <Route path="/projects/:id" element={<ProtectedRoute>
          <DetalleProyecto/>
            </ProtectedRoute>}/>
        <Route path="/" element={<ProtectedRoute> 
            <PaginaPrincipal/>
          </ProtectedRoute>}/>
      </Routes>
      </BrowserRouter>
    </AuthProvider>
  </React.StrictMode>
)