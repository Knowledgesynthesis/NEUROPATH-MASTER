export { normalCNSContent } from './normalCNS'
export { diffuseGliomasContent } from './diffuseGliomas'
export { circumscribedGliomasContent } from './circumscribedGliomas'
export { embryonalContent } from './embryonal'
export { meningiomaContent } from './meningioma'
export { neuronalContent } from './neuronal'
export { pituitaryContent } from './pituitary'
export { nerveContent } from './nerve'
export { lymphoidContent } from './lymphoid'
export { metastasisContent } from './metastasis'
export { whiteMatterContent } from './whiteMatter'
export { degenerativeContent } from './degenerative'
export { infectionContent } from './infection'
export { vascularContent } from './vascular'
export { traumaContent } from './trauma'
export { neuromuscularContent } from './neuromuscular'
export { pediatricContent } from './pediatric'
export { molecularContent } from './molecular'
export { pitfallsContent } from './pitfalls'
export { casesContent } from './cases'

import { normalCNSContent } from './normalCNS'
import { diffuseGliomasContent } from './diffuseGliomas'
import { circumscribedGliomasContent } from './circumscribedGliomas'
import { embryonalContent } from './embryonal'
import { meningiomaContent } from './meningioma'
import { neuronalContent } from './neuronal'
import { pituitaryContent } from './pituitary'
import { nerveContent } from './nerve'
import { lymphoidContent } from './lymphoid'
import { metastasisContent } from './metastasis'
import { whiteMatterContent } from './whiteMatter'
import { degenerativeContent } from './degenerative'
import { infectionContent } from './infection'
import { vascularContent } from './vascular'
import { traumaContent } from './trauma'
import { neuromuscularContent } from './neuromuscular'
import { pediatricContent } from './pediatric'
import { molecularContent } from './molecular'
import { pitfallsContent } from './pitfalls'
import { casesContent } from './cases'

export const contentMap: Record<string, typeof normalCNSContent> = {
  'normal': normalCNSContent,
  'diffuse-gliomas': diffuseGliomasContent,
  'circumscribed-gliomas': circumscribedGliomasContent,
  'embryonal': embryonalContent,
  'meningioma': meningiomaContent,
  'neuronal': neuronalContent,
  'pituitary-region': pituitaryContent,
  'nerve': nerveContent,
  'lymphoid': lymphoidContent,
  'metastasis': metastasisContent,
  'white-matter': whiteMatterContent,
  'degenerative': degenerativeContent,
  'infection': infectionContent,
  'vascular': vascularContent,
  'trauma': traumaContent,
  'neuromuscular': neuromuscularContent,
  'pediatric': pediatricContent,
  'molecular': molecularContent,
  'pitfalls': pitfallsContent,
}

export { casesContent as cases }
