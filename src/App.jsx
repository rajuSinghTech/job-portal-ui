import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider } from "./context/AuthContext";
import { JobProvider } from "./context/JobContext";
import { CompaniesProvider } from "./contexts/CompaniesContext";
import { JobsDataProvider } from "./contexts/JobsDataContext";
import Layout from "./components/Layout";
import ScrollToTop from "./components/ScrollToTop";
import ProtectedRoute from "./components/ProtectedRoute";

// Lazily loads a route's component via route.lazy (React Router v7's
// recommended code-splitting API), replacing the older React.lazy + Suspense pattern.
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

function App() {
  return (
    <AuthProvider>
      <JobsDataProvider>
        <JobProvider>
          <CompaniesProvider>
            <ThemeProvider>
              <Router>
                <ScrollToTop />
                <Routes>
                <Route path="/" element={<Layout />}>
                  <Route index lazy={lazyRoute(() => import("./pages/Home"))} />
                  <Route path="jobs" lazy={lazyRoute(() => import("./pages/Jobs"))} />
                  <Route path="jobs/:id" lazy={lazyRoute(() => import("./pages/JobDetail"))} />
                  <Route path="companies" lazy={lazyRoute(() => import("./pages/Companies"))} />
                  <Route path="companies/:id" lazy={lazyRoute(() => import("./pages/CompanyDetail"))} />

                  {/* Job Seeker Routes */}
                  <Route
                    path="profile"
                    lazy={lazyProtectedRoute(() => import("./pages/Profile"), ['ROLE_JOB_SEEKER'])}
                  />
                  <Route
                    path="applied-jobs"
                    lazy={lazyProtectedRoute(() => import("./pages/AppliedJobs"), ['ROLE_JOB_SEEKER'])}
                  />
                  <Route
                    path="saved-jobs"
                    lazy={lazyProtectedRoute(() => import("./pages/SavedJobs"), ['ROLE_JOB_SEEKER'])}
                  />

                  {/* Employer Routes */}
                  <Route
                    path="post-job"
                    lazy={lazyProtectedRoute(() => import("./pages/PostJob"), ['ROLE_EMPLOYER'])}
                  />
                  <Route
                    path="employer/jobs"
                    lazy={lazyProtectedRoute(() => import("./pages/MyJobs"), ['ROLE_EMPLOYER'])}
                  />
                  <Route
                    path="job-applicants/:jobId"
                    lazy={lazyProtectedRoute(() => import("./pages/JobApplicants"), ['ROLE_EMPLOYER'])}
                  />

                  {/* Admin Routes */}
                  <Route
                    path="admin"
                    lazy={lazyProtectedRoute(() => import("./pages/admin/Dashboard"), ['ROLE_ADMIN'])}
                  />
                  <Route
                    path="admin/companies"
                    lazy={lazyProtectedRoute(() => import("./pages/admin/CompanyManagement"), ['ROLE_ADMIN'])}
                  />
                  <Route
                    path="admin/employers"
                    lazy={lazyProtectedRoute(() => import("./pages/admin/EmployerManagement"), ['ROLE_ADMIN'])}
                  />
                  <Route
                    path="admin/contact-messages"
                    lazy={lazyProtectedRoute(() => import("./pages/admin/ContactMessages"), ['ROLE_ADMIN'])}
                  />

                  {/* Auth Routes */}
                  <Route path="login" lazy={lazyRoute(() => import("./pages/Login"))} />
                  <Route path="register" lazy={lazyRoute(() => import("./pages/Register"))} />

                  {/* Contact Route */}
                  <Route path="contact" lazy={lazyRoute(() => import("./pages/Contact"))} />
                </Route>
              </Routes>
            </Router>
          </ThemeProvider>
          </CompaniesProvider>
        </JobProvider>
      </JobsDataProvider>
    </AuthProvider>
  );
}

export default App;
