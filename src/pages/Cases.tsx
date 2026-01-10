import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, ChevronDown, ChevronUp, Home, Microscope, FlaskConical, Dna } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { casesContent } from '@/data/content/cases'

export function Cases() {
  const [expandedCase, setExpandedCase] = useState<string | null>(null)

  const toggleCase = (caseId: string) => {
    setExpandedCase(expandedCase === caseId ? null : caseId)
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
        <Link to="/" className="hover:text-foreground flex items-center gap-1">
          <Home className="h-4 w-4" />
          Home
        </Link>
        <span>/</span>
        <span className="text-foreground">Integrated Case Bank</span>
      </div>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-lg bg-blue-600">
            <BookOpen className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold">Integrated Case Bank</h1>
        </div>
        <p className="text-muted-foreground mt-2">
          Synthetic cases integrating light microscopy, immunohistochemistry, and molecular findings.
          Practice your diagnostic reasoning skills.
        </p>
      </div>

      {/* Info Banner */}
      <Card className="mb-8 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
        <CardContent className="pt-4">
          <p className="text-sm text-blue-700 dark:text-blue-300">
            <strong>Note:</strong> All cases are entirely synthetic for educational purposes.
            No real patient data or actual histology images are used.
          </p>
        </CardContent>
      </Card>

      {/* Cases List */}
      <div className="space-y-4">
        {casesContent.cases.map((caseItem) => (
          <Card key={caseItem.id} className="overflow-hidden">
            <CardHeader
              className="cursor-pointer hover:bg-accent/50 transition-colors"
              onClick={() => toggleCase(caseItem.id)}
            >
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{caseItem.title}</CardTitle>
                  <CardDescription className="mt-1">
                    {caseItem.clinicalHistory}
                  </CardDescription>
                </div>
                <Button variant="ghost" size="icon">
                  {expandedCase === caseItem.id ? (
                    <ChevronUp className="h-5 w-5" />
                  ) : (
                    <ChevronDown className="h-5 w-5" />
                  )}
                </Button>
              </div>
            </CardHeader>

            {expandedCase === caseItem.id && (
              <CardContent className="border-t pt-4 space-y-6">
                {/* Histologic Findings */}
                <div>
                  <h4 className="font-semibold flex items-center gap-2 mb-3">
                    <Microscope className="h-4 w-4 text-purple-500" />
                    Histologic Findings
                  </h4>
                  <ul className="space-y-1">
                    {caseItem.findings.map((finding, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <span className="text-primary mt-1">•</span>
                        <span>{finding}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* IHC Results */}
                <div>
                  <h4 className="font-semibold flex items-center gap-2 mb-3">
                    <FlaskConical className="h-4 w-4 text-green-500" />
                    Immunohistochemistry
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {caseItem.ihcResults.map((result, idx) => (
                      <Badge key={idx} variant="outline" className="font-normal">
                        {result}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Molecular Results */}
                <div>
                  <h4 className="font-semibold flex items-center gap-2 mb-3">
                    <Dna className="h-4 w-4 text-blue-500" />
                    Molecular Testing
                  </h4>
                  <p className="text-sm bg-muted p-3 rounded-md">
                    {caseItem.molecularResults}
                  </p>
                </div>

                {/* Diagnosis */}
                <div className="bg-primary/10 p-4 rounded-lg">
                  <h4 className="font-semibold mb-2">Final Diagnosis</h4>
                  <p className="text-lg font-medium text-primary">
                    {caseItem.diagnosis}
                  </p>
                </div>

                {/* Teaching Points */}
                <div>
                  <h4 className="font-semibold mb-3">Teaching Points</h4>
                  <ul className="space-y-2">
                    {caseItem.teachingPoints.map((point, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2 bg-muted p-2 rounded">
                        <span className="text-primary font-bold">{idx + 1}.</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between pt-8 border-t mt-8">
        <Link to="/">
          <Button variant="outline">
            <Home className="h-4 w-4 mr-2" />
            Home
          </Button>
        </Link>
        <Link to="/assessment">
          <Button>
            Take Assessment
          </Button>
        </Link>
      </div>
    </div>
  )
}
