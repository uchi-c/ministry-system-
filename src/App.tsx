import { Routes, Route } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import People from "./pages/People";
import PersonProfile from "./pages/PersonProfile";
import Groups from "./pages/Groups";
import Giving from "./pages/Giving";
import Events from "./pages/Events";
import Volunteers from "./pages/Volunteers";
import Communications from "./pages/Communications";
import Sermons from "./pages/Sermons";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import DesignSystem from "./pages/DesignSystem";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/people" element={<People />} />
        <Route path="/people/:id" element={<PersonProfile />} />
        <Route path="/groups" element={<Groups />} />
        <Route path="/giving" element={<Giving />} />
        <Route path="/events" element={<Events />} />
        <Route path="/volunteers" element={<Volunteers />} />
        <Route path="/communications" element={<Communications />} />
        <Route path="/sermons" element={<Sermons />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/design-system" element={<DesignSystem />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
