import { Link } from 'react-router-dom'
import { Brain, BookOpen, ClipboardCheck, Settings, AlertTriangle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { modules } from '@/data/modules'

export function Home() {
  return (
    <div className="max-w-6xl mx-auto">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <div className="flex justify-center mb-4">
          <div className="p-4 rounded-full bg-primary/10">
            <Brain className="h-12 w-12 text-primary" />
          </div>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold mb-3">Neuropath Master</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          A comprehensive neuropathology educational platform for pathology residents.
          Pattern recognition, molecular frameworks, and integrated case reasoning.
        </p>

        {/* Disclaimer Banner */}
        <div className="mt-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg max-w-2xl mx-auto">
          <div className="flex items-center justify-center gap-2 text-yellow-700 dark:text-yellow-400">
            <AlertTriangle className="h-5 w-5" />
            <span className="font-medium text-sm">Educational Use Only</span>
          </div>
          <p className="text-sm text-yellow-600 dark:text-yellow-500 mt-1">
            This app is for educational purposes only. Not for clinical diagnosis or patient care.
          </p>
        </div>
      </div>

      {/* Quick Access Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
        <Link to="/assessment">
          <Card className="hover:border-primary transition-colors cursor-pointer h-full">
            <CardHeader className="pb-2">
              <ClipboardCheck className="h-8 w-8 text-green-500 mb-2" />
              <CardTitle className="text-lg">Assessment</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Test your knowledge with session-based quizzes covering all topics.
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link to="/cases">
          <Card className="hover:border-primary transition-colors cursor-pointer h-full">
            <CardHeader className="pb-2">
              <BookOpen className="h-8 w-8 text-blue-500 mb-2" />
              <CardTitle className="text-lg">Case Bank</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Integrated synthetic cases with LM, IHC, and molecular reasoning.
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link to="/settings">
          <Card className="hover:border-primary transition-colors cursor-pointer h-full">
            <CardHeader className="pb-2">
              <Settings className="h-8 w-8 text-gray-500 mb-2" />
              <CardTitle className="text-lg">Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Customize your experience with theme options and app information.
              </p>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Module Grid */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-6">Learning Modules</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {modules.map((module) => {
            const Icon = module.icon
            return (
              <Link key={module.id} to={module.route}>
                <Card className="hover:border-primary transition-colors cursor-pointer h-full group">
                  <CardHeader className="pb-3">
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${module.color} group-hover:scale-110 transition-transform`}>
                        <Icon className="h-5 w-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-base leading-tight">
                          {module.shortTitle}
                        </CardTitle>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <CardDescription className="text-xs line-clamp-2">
                      {module.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Category Sections */}
      <div className="space-y-8">
        <section>
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Badge variant="default">Tumors</Badge>
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {['diffuse-gliomas', 'circumscribed-gliomas', 'embryonal', 'meningioma', 'neuronal', 'pituitary-region', 'nerve', 'lymphoid', 'metastasis'].map((id) => {
              const mod = modules.find(m => m.id === id)
              if (!mod) return null
              return (
                <Link
                  key={id}
                  to={mod.route}
                  className="p-3 rounded-lg border hover:border-primary hover:bg-accent transition-colors text-sm"
                >
                  {mod.shortTitle}
                </Link>
              )
            })}
          </div>
        </section>

        <section>
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Badge variant="secondary">Non-Neoplastic</Badge>
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {['white-matter', 'degenerative', 'infection', 'vascular', 'trauma'].map((id) => {
              const mod = modules.find(m => m.id === id)
              if (!mod) return null
              return (
                <Link
                  key={id}
                  to={mod.route}
                  className="p-3 rounded-lg border hover:border-primary hover:bg-accent transition-colors text-sm"
                >
                  {mod.shortTitle}
                </Link>
              )
            })}
          </div>
        </section>

        <section>
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Badge variant="outline">Special Topics</Badge>
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {['normal', 'neuromuscular', 'pediatric', 'molecular', 'pitfalls'].map((id) => {
              const mod = modules.find(m => m.id === id)
              if (!mod) return null
              return (
                <Link
                  key={id}
                  to={mod.route}
                  className="p-3 rounded-lg border hover:border-primary hover:bg-accent transition-colors text-sm"
                >
                  {mod.shortTitle}
                </Link>
              )
            })}
          </div>
        </section>
      </div>
    </div>
  )
}
