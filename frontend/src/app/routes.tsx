import { createBrowserRouter } from "react-router";
import { LandingPage } from "./components/LandingPage";
import { ChatApp } from "./components/ChatApp";
import { LucidApp } from "./components/LucidApp";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: LandingPage,
  },
  {
    path: "/chat",
    Component: ChatApp,
  },
  {
    path: "/lucid",
    Component: LucidApp,
  },
]);
