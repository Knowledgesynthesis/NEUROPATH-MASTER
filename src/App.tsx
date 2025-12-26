import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { Home } from '@/pages/Home'
import { Settings } from '@/pages/Settings'
import { Assessment } from '@/pages/Assessment'
import { Cases } from '@/pages/Cases'
import {
  NormalCNSPage,
  DiffuseGliomasPage,
  CircumscribedGliomasPage,
  EmbryonalPage,
  MeningiomaPage,
  NeuronalPage,
  PituitaryPage,
  NervePage,
  LymphoidPage,
  MetastasisPage,
  WhiteMatterPage,
  DegenerativePage,
  InfectionPage,
  VascularPage,
  TraumaPage,
  NeuromuscularPage,
  PediatricPage,
  MolecularPage,
  PitfallsPage,
} from '@/pages/modules'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="settings" element={<Settings />} />
          <Route path="assessment" element={<Assessment />} />
          <Route path="cases" element={<Cases />} />

          {/* Educational Modules */}
          <Route path="normal" element={<NormalCNSPage />} />
          <Route path="diffuse-gliomas" element={<DiffuseGliomasPage />} />
          <Route path="circumscribed-gliomas" element={<CircumscribedGliomasPage />} />
          <Route path="embryonal" element={<EmbryonalPage />} />
          <Route path="meningioma" element={<MeningiomaPage />} />
          <Route path="neuronal" element={<NeuronalPage />} />
          <Route path="pituitary-region" element={<PituitaryPage />} />
          <Route path="nerve" element={<NervePage />} />
          <Route path="lymphoid" element={<LymphoidPage />} />
          <Route path="metastasis" element={<MetastasisPage />} />
          <Route path="white-matter" element={<WhiteMatterPage />} />
          <Route path="degenerative" element={<DegenerativePage />} />
          <Route path="infection" element={<InfectionPage />} />
          <Route path="vascular" element={<VascularPage />} />
          <Route path="trauma" element={<TraumaPage />} />
          <Route path="neuromuscular" element={<NeuromuscularPage />} />
          <Route path="pediatric" element={<PediatricPage />} />
          <Route path="molecular" element={<MolecularPage />} />
          <Route path="pitfalls" element={<PitfallsPage />} />

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Router>
  )
}

function NotFound() {
  return (
    <div className="text-center py-12">
      <h1 className="text-4xl font-bold mb-4">404</h1>
      <p className="text-xl text-muted-foreground mb-6">Page not found</p>
      <a href="/" className="text-primary hover:underline">
        Return to Home
      </a>
    </div>
  )
}

export default App
