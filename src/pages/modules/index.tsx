import { ModuleLayout } from '@/components/layout/ModuleLayout'
import { contentMap } from '@/data/content'

interface ModulePageProps {
  moduleId: string
}

export function ModulePage({ moduleId }: ModulePageProps) {
  const content = contentMap[moduleId]

  if (!content) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold mb-4">Module Not Found</h1>
        <p className="text-muted-foreground">The requested module could not be found.</p>
      </div>
    )
  }

  return (
    <ModuleLayout
      moduleId={moduleId}
      title={content.title}
      sections={content.sections}
      quiz={content.quiz}
    />
  )
}

// Individual module page components for routing
export function NormalCNSPage() {
  return <ModulePage moduleId="normal" />
}

export function DiffuseGliomasPage() {
  return <ModulePage moduleId="diffuse-gliomas" />
}

export function CircumscribedGliomasPage() {
  return <ModulePage moduleId="circumscribed-gliomas" />
}

export function EmbryonalPage() {
  return <ModulePage moduleId="embryonal" />
}

export function MeningiomaPage() {
  return <ModulePage moduleId="meningioma" />
}

export function NeuronalPage() {
  return <ModulePage moduleId="neuronal" />
}

export function PituitaryPage() {
  return <ModulePage moduleId="pituitary-region" />
}

export function NervePage() {
  return <ModulePage moduleId="nerve" />
}

export function LymphoidPage() {
  return <ModulePage moduleId="lymphoid" />
}

export function MetastasisPage() {
  return <ModulePage moduleId="metastasis" />
}

export function WhiteMatterPage() {
  return <ModulePage moduleId="white-matter" />
}

export function DegenerativePage() {
  return <ModulePage moduleId="degenerative" />
}

export function InfectionPage() {
  return <ModulePage moduleId="infection" />
}

export function VascularPage() {
  return <ModulePage moduleId="vascular" />
}

export function TraumaPage() {
  return <ModulePage moduleId="trauma" />
}

export function NeuromuscularPage() {
  return <ModulePage moduleId="neuromuscular" />
}

export function PediatricPage() {
  return <ModulePage moduleId="pediatric" />
}

export function MolecularPage() {
  return <ModulePage moduleId="molecular" />
}

export function PitfallsPage() {
  return <ModulePage moduleId="pitfalls" />
}
