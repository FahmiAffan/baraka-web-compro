import { createBrowserRouter, Navigate } from "react-router-dom";
import App from "../App";
import Layout from "../components/layout/Layout";
import Home from "../pages/home/HomePage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      /* URL lama tetap hidup: dialihkan ke section Our Projects / Our Teams di Home. */
      { path: "our-projects", element: <Navigate to="/#projects" replace /> },
      { path: "our-teams", element: <Navigate to="/#teams" replace /> },
      { path: "home", element: <Navigate to="/" replace /> },
      { path: "app", element: <App /> },
    ],
  },
]);
