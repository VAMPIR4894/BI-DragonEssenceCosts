import { Route, Routes } from 'react-router-dom';
import Layout from './Layout';
import Home from './Home';
import BiPage from '../pages/bi/BiPage';
import FactionsPage from '../pages/factions/FactionsPage';
import GearPage from '../pages/gear/GearPage';
import RelicsPage from '../pages/relics/RelicsPage';
import SpiritsPage from '../pages/spirits/SpiritsPage';
import UwPage from '../pages/uw/UwPage';
import TrialPage from '../pages/trial/TrialPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="bi" element={<BiPage />} />
        <Route path="gear" element={<GearPage />} />
        <Route path="factions" element={<FactionsPage />} />
        <Route path="uw" element={<UwPage />} />
        <Route path="relics" element={<RelicsPage />} />
        <Route path="spirits" element={<SpiritsPage />} />
        <Route path="trial" element={<TrialPage />} />
        <Route path="*" element={<Home />} />
      </Route>
    </Routes>
  );
}
