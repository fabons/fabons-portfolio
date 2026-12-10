import axios from "axios";

export const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "";
export const API = `${BACKEND_URL}/api`;

const TOKEN_KEY = "fabons_admin_token";
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));
export const authHeaders = () => ({ headers: { Authorization: `Bearer ${getToken()}` } });

export const imgSrc = (url) => (url && url.startsWith("/api/") ? `${BACKEND_URL}${url}` : url || "");

export const fetchWorks = async () => {
  if (!BACKEND_URL) return [];
  const res = await axios.get(`${API}/works`);
  return Array.isArray(res.data) ? res.data : [];
};

export const fetchMarkets = async () => {
  if (!BACKEND_URL) return [];
  const res = await axios.get(`${API}/marketplaces`);
  return Array.isArray(res.data) ? res.data : [];
};

export const formatErr = (e) => {
  const d = e?.response?.data?.detail;
  if (typeof d === "string") return d;
  if (Array.isArray(d)) return d.map((x) => x?.msg).filter(Boolean).join(" ");
  return e?.message || "Something went wrong";
};

export const CONTACT = {
  email: "khalifabdil9@gmail.com",
  wa: "08990118700",
  waLink: "https://wa.me/628990118700",
  ig: "fab.ons",
  igLink: "https://instagram.com/fab.ons",
};
