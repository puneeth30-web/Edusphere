import React from "react";
import {
  RouterProvider,
  createBrowserRouter,
  Navigate,
} from "react-router-dom";

import ReactDOM from "react-dom/client";
import "./index.css";

import {
  TopicPage,
  RoadmapPage,
  QuizPage,
  Login,
  Register,
  HomePage,
} from "./pages/index";

import UserProfile from "./pages/userprofile/profile";

import SubscriptionPage from "./pages/subscription/subscription";
import Certificate from "./pages/certificate/certificate";

import App from "./App";
import reportWebVitals from "./reportWebVitals";

const router = createBrowserRouter([
  {
    path: "/",
    element: <HomePage />,
  },

  {
    path: "/login",
    element: <Login />,
  },

  {
    path: "/register",
    element: <Register />,
  },

  {
  path: "/profile",
  element: <UserProfile />,
  },

  {
    path: "/test",
    element: <App />,
  },

  {
    path: "/roadmap/",
    element: <RoadmapPage />,
  },

  {
    path: "/quiz/",
    element: <QuizPage />,
  },

  {
    path: "/topic/",
    element: <TopicPage />,
  },

  {
    path: "/subscription/",
    element: <SubscriptionPage />,
  },

  {
    path: "/certificate",
    element: <Certificate />,
  },
]);

const root = ReactDOM.createRoot(
  document.getElementById("root")
);

root.render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);

reportWebVitals();