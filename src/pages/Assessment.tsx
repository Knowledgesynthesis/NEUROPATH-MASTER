import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, RotateCcw, CheckCircle, XCircle, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { getRandomQuestions, type Question } from '@/data/assessmentQuestions'

type QuizState = 'intro' | 'quiz' | 'result'

export function Assessment() {
  const [state, setState] = useState<QuizState>('intro')
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showExplanation, setShowExplanation] = useState(false)
  const [answers, setAnswers] = useState<{ questionId: string; selected: number; correct: boolean }[]>([])

  const startQuiz = (count: number) => {
    const q = getRandomQuestions(count)
    setQuestions(q)
    setCurrentIndex(0)
    setSelectedAnswer(null)
    setShowExplanation(false)
    setAnswers([])
    setState('quiz')
  }

  const submitAnswer = () => {
    if (selectedAnswer === null) return

    const isCorrect = selectedAnswer === questions[currentIndex].correctIndex
    setAnswers([...answers, {
      questionId: questions[currentIndex].id,
      selected: selectedAnswer,
      correct: isCorrect
    }])
    setShowExplanation(true)
  }

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1)
      setSelectedAnswer(null)
      setShowExplanation(false)
    } else {
      setState('result')
    }
  }

  const restartQuiz = () => {
    setState('intro')
    setQuestions([])
    setCurrentIndex(0)
    setSelectedAnswer(null)
    setShowExplanation(false)
    setAnswers([])
  }

  const correctCount = useMemo(() => answers.filter(a => a.correct).length, [answers])
  const progress = questions.length > 0 ? ((currentIndex + 1) / questions.length) * 100 : 0

  if (state === 'intro') {
    return (
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl md:text-3xl font-bold mb-6">Assessment</h1>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Test Your Knowledge</CardTitle>
            <CardDescription>
              Session-based quiz covering all neuropathology topics.
              Your answers are not tracked or saved.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Select the number of questions to answer. Questions are randomly selected
              from all modules.
            </p>

            <div className="grid grid-cols-2 gap-4">
              <Button
                variant="outline"
                className="h-20 text-lg"
                onClick={() => startQuiz(10)}
              >
                10 Questions
                <br />
                <span className="text-sm text-muted-foreground">Quick Quiz</span>
              </Button>
              <Button
                variant="outline"
                className="h-20 text-lg"
                onClick={() => startQuiz(20)}
              >
                20 Questions
                <br />
                <span className="text-sm text-muted-foreground">Standard</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">About This Assessment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>• Questions are randomly selected from all modules</p>
            <p>• Immediate feedback with explanations</p>
            <p>• Session-only - no data is saved or tracked</p>
            <p>• Take as many times as you want</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (state === 'quiz') {
    const question = questions[currentIndex]

    return (
      <div className="max-w-2xl mx-auto">
        {/* Progress Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">
              Question {currentIndex + 1} of {questions.length}
            </span>
            <Badge variant="outline">{question.category}</Badge>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Question Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg leading-relaxed">
              {question.question}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={selectedAnswer?.toString()}
              onValueChange={(val) => !showExplanation && setSelectedAnswer(parseInt(val))}
              className="space-y-3"
            >
              {question.options.map((option, idx) => {
                let bgClass = ''
                if (showExplanation) {
                  if (idx === question.correctIndex) {
                    bgClass = 'bg-green-100 dark:bg-green-900/30 border-green-500'
                  } else if (idx === selectedAnswer && idx !== question.correctIndex) {
                    bgClass = 'bg-red-100 dark:bg-red-900/30 border-red-500'
                  }
                }

                return (
                  <div
                    key={idx}
                    className={`flex items-center space-x-3 p-3 rounded-lg border ${bgClass} ${
                      !showExplanation ? 'hover:bg-accent cursor-pointer' : ''
                    }`}
                  >
                    <RadioGroupItem
                      value={idx.toString()}
                      id={`option-${idx}`}
                      disabled={showExplanation}
                    />
                    <Label
                      htmlFor={`option-${idx}`}
                      className="flex-1 cursor-pointer text-sm"
                    >
                      {option}
                    </Label>
                    {showExplanation && idx === question.correctIndex && (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    )}
                    {showExplanation && idx === selectedAnswer && idx !== question.correctIndex && (
                      <XCircle className="h-5 w-5 text-red-500" />
                    )}
                  </div>
                )
              })}
            </RadioGroup>

            {showExplanation && (
              <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <p className="text-sm font-medium text-blue-700 dark:text-blue-300 mb-1">
                  Explanation:
                </p>
                <p className="text-sm">{question.explanation}</p>
              </div>
            )}
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button variant="outline" onClick={restartQuiz}>
              Cancel
            </Button>
            {!showExplanation ? (
              <Button onClick={submitAnswer} disabled={selectedAnswer === null}>
                Submit Answer
              </Button>
            ) : (
              <Button onClick={nextQuestion}>
                {currentIndex < questions.length - 1 ? (
                  <>
                    Next Question
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                ) : (
                  'See Results'
                )}
              </Button>
            )}
          </CardFooter>
        </Card>
      </div>
    )
  }

  // Results state
  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Quiz Complete!</CardTitle>
          <CardDescription>Here are your results for this session</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center">
            <div className="text-5xl font-bold text-primary mb-2">
              {correctCount} / {questions.length}
            </div>
            <p className="text-lg text-muted-foreground">
              {Math.round((correctCount / questions.length) * 100)}% Correct
            </p>
          </div>

          <Progress
            value={(correctCount / questions.length) * 100}
            className="h-4"
          />

          <div className="p-4 bg-muted rounded-lg">
            <h4 className="font-medium mb-2">Session Summary</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Total Questions:</span>
                <span className="ml-2 font-medium">{questions.length}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Correct:</span>
                <span className="ml-2 font-medium text-green-600">{correctCount}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Incorrect:</span>
                <span className="ml-2 font-medium text-red-600">{questions.length - correctCount}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Score:</span>
                <span className="ml-2 font-medium">{Math.round((correctCount / questions.length) * 100)}%</span>
              </div>
            </div>
          </div>

          <p className="text-sm text-center text-muted-foreground">
            This session's results are not saved. Take another quiz anytime!
          </p>
        </CardContent>
        <CardFooter className="flex justify-center gap-4">
          <Link to="/">
            <Button variant="outline">
              <Home className="mr-2 h-4 w-4" />
              Home
            </Button>
          </Link>
          <Button onClick={restartQuiz}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Take Another Quiz
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
