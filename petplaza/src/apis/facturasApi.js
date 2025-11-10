// src/apis/facturasApi.js
import axios from "axios";

/* ==========================================================
   🌎 CONFIGURACIÓN AUTOMÁTICA DE BASE_URL
========================================================== */
const isLocal =
  typeof window !== "undefined" && window.location.hostname === "localhost";

const BASE_URL = isLocal
  ? "http://localhost:5000/api/facturas"
  : "/api/facturas";

/* ==========================================================
   🚀 CLIENTE AXIOS BASE
========================================================== */
const api = axios.create({
  baseURL: BASE_URL.replace("/api/facturas", ""),
  headers: { "Content-Type": "application/json" },
  withCredentials: false,
});

/* ==========================================================
   📦 OBTENER TODAS LAS FACTURAS
========================================================== */
export const getFacturas = async () => {
  try {
    const res = await api.get("/api/facturas");
    return Array.isArray(res.data) ? res.data : [];
  } catch (error) {
    console.error("❌ Error en getFacturas:", error);
    return [];
  }
};

/* ==========================================================
   🧾 CREAR NUEVA FACTURA
========================================================== */
export const createFactura = async (data) => {
  try {
    const res = await api.post("/api/facturas", data);
    return res.data;
  } catch (error) {
    console.error("❌ Error en createFactura:", error);
    throw new Error(
      error.response?.data?.mensaje || "Error creando factura"
    );
  }
};

/* ==========================================================
   ✏️ ACTUALIZAR FACTURA COMPLETA
========================================================== */
export const updateFactura = async (id, data) => {
  try {
    const res = await api.put(`/api/facturas/${id}`, data);
    return res.data;
  } catch (error) {
    console.error("❌ Error en updateFactura:", error);
    throw new Error(
      error.response?.data?.mensaje || "Error actualizando factura"
    );
  }
};

/* ==========================================================
   🔄 ACTUALIZAR ESTADO (Pagado/Pendiente)
========================================================== */
export const updateFacturaEstado = async (id, estado) => {
  try {
    const res = await api.put(`/api/facturas/${id}/estado`, { estado });
    return res.data;
  } catch (error) {
    console.error("❌ Error en updateFacturaEstado:", error);
    throw new Error(
      error.response?.data?.mensaje ||
        "Error actualizando el estado de la factura"
    );
  }
};

/* ==========================================================
   🗑️ ELIMINAR FACTURA
========================================================== */
export const deleteFactura = async (id) => {
  try {
    const res = await api.delete(`/api/facturas/${id}`);
    return res.data;
  } catch (error) {
    console.error("❌ Error en deleteFactura:", error);
    throw new Error(
      error.response?.data?.mensaje || "Error eliminando factura"
    );
  }
};

/* ==========================================================
   🔍 OBTENER FACTURA POR ID
========================================================== */
export const getFacturaById = async (id) => {
  try {
    const res = await api.get(`/api/facturas/${id}`);
    return res.data;
  } catch (error) {
    console.error("❌ Error en getFacturaById:", error);
    throw new Error(
      error.response?.data?.mensaje || "Error obteniendo factura"
    );
  }
};

