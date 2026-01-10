import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'
import { modules } from '@/data/modules'
import type { ReactNode } from 'react'

interface Section {
  id: string
  title: string
  content: string
  keyPoints?: string[]
}

interface Quiz {
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

interface ModuleLayoutProps {
  moduleId: string
  title: string
  sections: Section[]
  quiz?: Quiz[]
  children?: ReactNode
}

export function ModuleLayout({ moduleId, title, sections, quiz, children }: ModuleLayoutProps) {
  const navigate = useNavigate()

  const currentIndex = modules.findIndex(m => m.id === moduleId)
  const prevModule = currentIndex > 0 ? modules[currentIndex - 1] : null
  const nextModule = currentIndex < modules.length - 1 ? modules[currentIndex + 1] : null
  const currentModule = modules.find(m => m.id === moduleId)

  return (
    <div className="max-w-4xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
        <Link to="/" className="hover:text-foreground flex items-center gap-1">
          <Home className="h-4 w-4" />
          Home
        </Link>
        <span>/</span>
        <span className="text-foreground">{title}</span>
      </div>

      {/* Module Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          {currentModule && (
            <div className={`p-2 rounded-lg ${currentModule.color}`}>
              <currentModule.icon className="h-6 w-6 text-white" />
            </div>
          )}
          <h1 className="text-2xl md:text-3xl font-bold">{title}</h1>
        </div>
        {currentModule && (
          <p className="text-muted-foreground mt-2">{currentModule.description}</p>
        )}
      </div>

      {/* Content Sections */}
      <div className="space-y-6 mb-8">
        {sections.map((section) => (
          <Card key={section.id}>
            <CardHeader>
              <CardTitle className="text-xl">{section.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className="prose prose-sm dark:prose-invert max-w-none"
                dangerouslySetInnerHTML={{
                  __html: section.content
                    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                    .replace(/\n/g, '<br />')
                }}
              />
              {section.keyPoints && section.keyPoints.length > 0 && (
                <div className="mt-4 p-4 bg-muted rounded-lg">
                  <h4 className="font-semibold text-sm mb-2">Key Points:</h4>
                  <ul className="space-y-1">
                    {section.keyPoints.map((point, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <span className="text-primary mt-1">•</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Additional Content */}
      {children}

      {/* Quick Quiz Section */}
      {quiz && quiz.length > 0 && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Quick Quiz</CardTitle>
            <CardDescription>Test your understanding of this module</CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              {quiz.map((q, idx) => (
                <AccordionItem key={idx} value={`q-${idx}`}>
                  <AccordionTrigger className="text-left">
                    <span className="flex items-center gap-2">
                      <Badge variant="outline">Q{idx + 1}</Badge>
                      <span className="text-sm">{q.question}</span>
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-3 pl-4">
                      {q.options.map((opt, optIdx) => (
                        <div
                          key={optIdx}
                          className={`p-2 rounded-md text-sm ${
                            optIdx === q.correctIndex
                              ? 'bg-green-100 dark:bg-green-900/30 border border-green-500'
                              : 'bg-muted'
                          }`}
                        >
                          {optIdx === q.correctIndex && (
                            <span className="text-green-600 dark:text-green-400 font-medium mr-2">✓</span>
                          )}
                          {opt}
                        </div>
                      ))}
                      <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md">
                        <p className="text-sm font-medium text-blue-700 dark:text-blue-300">Explanation:</p>
                        <p className="text-sm mt-1">{q.explanation}</p>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between pt-6 border-t">
        {prevModule ? (
          <Button
            variant="outline"
            onClick={() => navigate(prevModule.route)}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">{prevModule.shortTitle}</span>
            <span className="sm:hidden">Previous</span>
          </Button>
        ) : (
          <Button variant="outline" onClick={() => navigate('/')}>
            <Home className="h-4 w-4 mr-2" />
            Home
          </Button>
        )}

        {nextModule ? (
          <Button
            onClick={() => navigate(nextModule.route)}
            className="flex items-center gap-2"
          >
            <span className="hidden sm:inline">{nextModule.shortTitle}</span>
            <span className="sm:hidden">Next</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={() => navigate('/assessment')}>
            Take Assessment
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        )}
      </div>
    </div>
  )
}
