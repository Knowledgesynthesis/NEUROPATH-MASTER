import { Sun, Moon, Info, AlertTriangle, Brain } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { useThemeStore } from '@/store/themeStore'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'

export function Settings() {
  const { theme, setTheme } = useThemeStore()

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl md:text-3xl font-bold mb-6">Settings</h1>

      <div className="space-y-6">
        {/* Theme Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {theme === 'dark' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
              Appearance
            </CardTitle>
            <CardDescription>Customize how the app looks</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="dark-mode">Dark Mode</Label>
                <p className="text-sm text-muted-foreground">
                  Toggle between light and dark themes
                </p>
              </div>
              <Switch
                id="dark-mode"
                checked={theme === 'dark'}
                onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
              />
            </div>
          </CardContent>
        </Card>

        {/* About Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-primary" />
              About Neuropath Master
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Neuropath Master is a comprehensive educational platform designed for pathology
              residents learning neuropathology. The app covers all major topics encountered
              during a neuropathology rotation and board preparation.
            </p>

            <div className="space-y-2">
              <h4 className="font-medium text-sm">Key Features:</h4>
              <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                <li>20 comprehensive learning modules</li>
                <li>Pattern recognition approach to diagnosis</li>
                <li>Molecular and IHC frameworks</li>
                <li>Integrated synthetic case studies</li>
                <li>Session-based assessments</li>
                <li>Mobile-first, offline-ready design</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium text-sm">Target Audience:</h4>
              <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                <li>PGY1-PGY4 Pathology Residents</li>
                <li>Neuropathology Fellows</li>
                <li>Medical Students on Pathology Rotations</li>
                <li>Pathologists reviewing neuropathology concepts</li>
              </ul>
            </div>

            <div className="pt-2 border-t">
              <p className="text-xs text-muted-foreground">
                Version 1.0.0 | Built with React, TypeScript, and Tailwind CSS
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Disclaimers */}
        <Card className="border-yellow-200 dark:border-yellow-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-700 dark:text-yellow-400">
              <AlertTriangle className="h-5 w-5" />
              Important Disclaimers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="educational">
                <AccordionTrigger>Educational Purpose Only</AccordionTrigger>
                <AccordionContent>
                  <p className="text-sm text-muted-foreground">
                    This application is designed exclusively for educational purposes. All content,
                    including images, diagrams, and case studies, are synthetic and created for
                    learning. This app should NOT be used for clinical diagnosis, patient care,
                    or any medical decision-making.
                  </p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="no-phi">
                <AccordionTrigger>No Protected Health Information</AccordionTrigger>
                <AccordionContent>
                  <p className="text-sm text-muted-foreground">
                    This application does not contain any protected health information (PHI),
                    patient data, or real clinical images. All cases and images are entirely
                    synthetic and created for educational illustration only. No actual patient
                    information is used or stored.
                  </p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="not-diagnostic">
                <AccordionTrigger>Not for Diagnostic Use</AccordionTrigger>
                <AccordionContent>
                  <p className="text-sm text-muted-foreground">
                    The information provided in this application is for educational reference only
                    and should not be used as a substitute for professional medical judgment or
                    formal pathology training. Actual diagnosis requires examination of real
                    specimens by qualified pathologists using appropriate clinical context.
                  </p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="no-treatment">
                <AccordionTrigger>No Treatment Guidance</AccordionTrigger>
                <AccordionContent>
                  <p className="text-sm text-muted-foreground">
                    This application does not provide treatment recommendations or clinical
                    management guidance. Treatment decisions should be made by qualified
                    healthcare providers based on comprehensive patient evaluation and
                    current evidence-based guidelines.
                  </p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="accuracy">
                <AccordionTrigger>Content Accuracy</AccordionTrigger>
                <AccordionContent>
                  <p className="text-sm text-muted-foreground">
                    While every effort has been made to ensure accuracy, medical knowledge
                    evolves continuously. Users should verify information against current
                    primary sources, WHO classifications, and peer-reviewed literature.
                    The developers are not responsible for any errors or omissions.
                  </p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
        </Card>

        {/* Information Box */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="h-5 w-5 text-blue-500" />
              Additional Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-medium text-sm mb-1">Conceptual Alignment</h4>
              <p className="text-sm text-muted-foreground">
                Content is conceptually aligned with WHO CNS Tumor Classification (2021)
                and standard neuropathology textbooks for educational purposes.
              </p>
            </div>

            <div>
              <h4 className="font-medium text-sm mb-1">All Images Are Synthetic</h4>
              <p className="text-sm text-muted-foreground">
                All visual content in this application consists of icons, diagrams, and
                synthetic illustrations. No real histology images are used.
              </p>
            </div>

            <div>
              <h4 className="font-medium text-sm mb-1">Offline Capability</h4>
              <p className="text-sm text-muted-foreground">
                This app is designed to work offline once loaded, making it accessible
                during rotations and study sessions without internet connectivity.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
