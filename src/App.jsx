import { Route, Routes } from 'react-router-dom';
import PublicLayout from './components/layout/PublicLayout';
import AdminLayout from './components/layout/AdminLayout';
import ScrollToTop from './components/common/ScrollToTop';
import ProtectedRoute from './components/admin/ProtectedRoute';
import AdminLogin from './pages/admin/AdminLogin';
import AdminOverview from './pages/admin/AdminOverview';
import ManageProfile from './pages/admin/ManageProfile';
import ManageProjects from './pages/admin/ManageProjects';
import ManageCertificates from './pages/admin/ManageCertificates';
import ManageSkills from './pages/admin/ManageSkills';
import ManageEducation from './pages/admin/ManageEducation';
import ManageMessages from './pages/admin/ManageMessages';
import Home from './pages/public/Home';
import About from './pages/public/About';
import Skills from './pages/public/Skills';
import Education from './pages/public/Education';
import Projects from './pages/public/Projects';
import Certifications from './pages/public/Certifications';
import Resume from './pages/public/Resume';
import Contact from './pages/public/Contact';
import NotFound from './pages/public/NotFound';

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/skills" element={<Skills />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/certifications" element={<Certifications />} />
          <Route path="/education" element={<Education />} />
          <Route path="/resume" element={<Resume />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route path="/admin/login" element={<AdminLogin />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverview />} />
            <Route path="profile" element={<ManageProfile />} />
            <Route path="projects" element={<ManageProjects />} />
            <Route path="certificates" element={<ManageCertificates />} />
            <Route path="skills" element={<ManageSkills />} />
            <Route path="education" element={<ManageEducation />} />
            <Route path="messages" element={<ManageMessages />} />
          </Route>
        </Route>
      </Routes>
    </>
  );
}