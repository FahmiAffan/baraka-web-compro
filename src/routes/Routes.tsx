import { createBrowserRouter, Navigate } from "react-router-dom";
import App from "../App";
import Layout from "../components/layout/Layout";
import Home from "../pages/home/HomePage";
import OurProject from "../pages/project/OurProjectPage";
import OurTeams from "../pages/team/OurTeamsPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: "our-projects", element: <OurProject /> },
      { path: "our-teams", element: <OurTeams /> },
      { path: "home", element: <Navigate to="/" replace /> },
      { path: "app", element: <App /> },
    ],
  },
]);
