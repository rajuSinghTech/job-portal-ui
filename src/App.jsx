import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider } from "./context/AuthContext";
import { JobProvider } from "./context/JobContext";
import { CompaniesProvider } from "./contexts/CompaniesContext";
import { JobsDataProvider } from "./contexts/JobsDataContext";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

// Lazily loads a route's component via route.lazy (React Router v7's
// recommended code-splitting API). Requires a data router (createBrowserRouter).
const lazyRoute = (importer) => async () => {
  const { default: Component } = await importer();
  return { Component };
};

// Same as lazyRoute, but wraps the resolved component in ProtectedRoute.
const lazyProtectedRoute = (importer, allowedRoles) => async () => {
  const { default: Component } = await importer();
  return {
    Component: () => (
      <ProtectedRoute allowedRoles={allowedRoles}>
        <Component />
      </ProtectedRoute>
    ),
  };
};

const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, lazy: lazyRoute(() => import("./pages/Home")) },
      { path: "jobs", lazy: lazyRoute(() => import("./pages/Jobs")) },
      { path: "jobs/:id", lazy: lazyRoute(() => import("./pages/JobDetail")) },
      { path: "companies", lazy: lazyRoute(() => import("./pages/Companies")) },
      { path: "companies/:id", lazy: lazyRoute(() => import("./pages/CompanyDetail")) },

      // Job Seeker Routes
      { path: "profile", lazy: lazyProtectedRoute(() => import("./pages/Profile"), ['ROLE_JOB_SEEKER']) },
      { path: "applied-jobs", lazy: lazyProtectedRoute(() => import("./pages/AppliedJobs"), ['ROLE_JOB_SEEKER']) },
      { path: "saved-jobs", lazy: lazyProtectedRoute(() => import("./pages/SavedJobs"), ['ROLE_JOB_SEEKER']) },

      // Employer Routes
      { path: "post-job", lazy: lazyProtectedRoute(() => import("./pages/PostJob"), ['ROLE_EMPLOYER']) },
      { path: "employer/jobs", lazy: lazyProtectedRoute(() => import("./pages/MyJobs"), ['ROLE_EMPLOYER']) },
      { path: "job-applicants/:jobId", lazy: lazyProtectedRoute(() => import("./pages/JobApplicants"), ['ROLE_EMPLOYER']) },

      // Admin Routes
      { path: "admin", lazy: lazyProtectedRoute(() => import("./pages/admin/Dashboard"), ['ROLE_ADMIN']) },
      { path: "admin/companies", lazy: lazyProtectedRoute(() => import("./pages/admin/CompanyManagement"), ['ROLE_ADMIN']) },
      { path: "admin/employers", lazy: lazyProtectedRoute(() => import("./pages/admin/EmployerManagement"), ['ROLE_ADMIN']) },
      { path: "admin/contact-messages", lazy: lazyProtectedRoute(() => import("./pages/admin/ContactMessages"), ['ROLE_ADMIN']) },

      // Auth Routes
      { path: "login", lazy: lazyRoute(() => import("./pages/Login")) },
      { path: "register", lazy: lazyRoute(() => import("./pages/Register")) },

      // Contact Route
      { path: "contact", lazy: lazyRoute(() => import("./pages/Contact")) },
    ],
  },
]);

function App() {
  return (
    <AuthProvider>
      <JobsDataProvider>
        <JobProvider>
          <CompaniesProvider>
            <ThemeProvider>
              <RouterProvider router={router} />
            </ThemeProvider>
          </CompaniesProvider>
        </JobProvider>
      </JobsDataProvider>
    </AuthProvider>
  );
}

export default App;
