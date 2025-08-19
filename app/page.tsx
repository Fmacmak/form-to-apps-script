"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Copy, FileText, Code2, Sparkles } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function FormToAppsScript() {
  const [formDescription, setFormDescription] = useState("")
  const [generatedCode, setGeneratedCode] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const { toast } = useToast()

  const parseFormDescription = (description: string): string => {
    if (!description.trim()) return ""

    const lines = description.split("\n").filter((line) => line.trim())

    let appsScriptCode = `function createForm() {
  // Create a new Google Form
  var form = FormApp.create('Generated Form');
  
  // Set form description
  form.setDescription('Form generated from natural language description');
  
`

    lines.forEach((line, index) => {
      const trimmedLine = line.trim().toLowerCase()

      // Parse different field types
      if (trimmedLine.includes("name") && (trimmedLine.includes("required") || trimmedLine.includes("short"))) {
        appsScriptCode += `  // Name field - short answer, required
  var nameItem = form.addTextItem();
  nameItem.setTitle('Name');
  nameItem.setRequired(true);
  
`
      } else if (trimmedLine.includes("email")) {
        appsScriptCode += `  // Email field - text validation
  var emailItem = form.addTextItem();
  emailItem.setTitle('Email Address');
  emailItem.setRequired(true);
  var emailValidation = FormApp.createTextValidation()
    .requireTextIsEmail()
    .build();
  emailItem.setValidation(emailValidation);
  
`
      } else if (trimmedLine.includes("age") && trimmedLine.includes("numeric")) {
        appsScriptCode += `  // Age field - numeric input
  var ageItem = form.addTextItem();
  ageItem.setTitle('Age');
  var numberValidation = FormApp.createTextValidation()
    .requireNumber()
    .build();
  ageItem.setValidation(numberValidation);
  
`
      } else if (trimmedLine.includes("multiple choice") || trimmedLine.includes("choice:")) {
        const title = line.split(",")[0].trim()
        const choicesMatch = line.match(/:\s*(.+)$/)
        const choices = choicesMatch
          ? choicesMatch[1].split(",").map((c) => c.trim())
          : ["Option 1", "Option 2", "Option 3"]

        appsScriptCode += `  // ${title} - multiple choice
  var choiceItem = form.addMultipleChoiceItem();
  choiceItem.setTitle('${title}');
  choiceItem.setChoiceValues([${choices.map((c) => `'${c}'`).join(", ")}]);
  
`
      } else if (trimmedLine.includes("checkbox") || trimmedLine.includes("select multiple")) {
        const title = line.split(",")[0].trim()
        const choicesMatch = line.match(/:\s*(.+)$/)
        const choices = choicesMatch
          ? choicesMatch[1].split(",").map((c) => c.trim())
          : ["Option 1", "Option 2", "Option 3"]

        appsScriptCode += `  // ${title} - checkboxes
  var checkboxItem = form.addCheckboxItem();
  checkboxItem.setTitle('${title}');
  checkboxItem.setChoiceValues([${choices.map((c) => `'${c}'`).join(", ")}]);
  
`
      } else if (trimmedLine.includes("paragraph") || trimmedLine.includes("long text")) {
        const title = line.split(",")[0].trim()
        appsScriptCode += `  // ${title} - paragraph text
  var paragraphItem = form.addParagraphTextItem();
  paragraphItem.setTitle('${title}');
  
`
      } else if (trimmedLine.includes("scale") || trimmedLine.includes("rating")) {
        const title = line.split(",")[0].trim()
        if (trimmedLine.includes("scale")) {
          appsScriptCode += `  // ${title} - linear scale
  var scaleItem = form.addScaleItem();
  scaleItem.setTitle('${title}');
  scaleItem.setBounds(1, 5);
  scaleItem.setLabels('Poor', 'Excellent');
  
`
        } else {
          appsScriptCode += `  // ${title} - rating
  var ratingItem = form.addRatingItem();
  ratingItem.setTitle('${title}');
  ratingItem.setRatingScaleLevel(5);
  ratingItem.setRatingIcon(FormApp.RatingIconType.STAR);
  
`
        }
      } else if (trimmedLine.includes("date")) {
        const title = line.split(",")[0].trim()
        appsScriptCode += `  // ${title} - date
  var dateItem = form.addDateItem();
  dateItem.setTitle('${title}');
  
`
      } else if (trimmedLine.includes("time")) {
        const title = line.split(",")[0].trim()
        appsScriptCode += `  // ${title} - time
  var timeItem = form.addTimeItem();
  timeItem.setTitle('${title}');
  
`
      } else if (trimmedLine.includes("dropdown") || trimmedLine.includes("list")) {
        const title = line.split(",")[0].trim()
        const choicesMatch = line.match(/:\s*(.+)$/)
        const choices = choicesMatch
          ? choicesMatch[1].split(",").map((c) => c.trim())
          : ["Option 1", "Option 2", "Option 3"]

        appsScriptCode += `  // ${title} - dropdown list
  var listItem = form.addListItem();
  listItem.setTitle('${title}');
  listItem.setChoiceValues([${choices.map((c) => `'${c}'`).join(", ")}]);
  
`
      } else if (trimmedLine.includes("grid") || trimmedLine.includes("matrix")) {
        const title = line.split(",")[0].trim()
        appsScriptCode += `  // ${title} - multiple choice grid
  var gridItem = form.addGridItem();
  gridItem.setTitle('${title}');
  gridItem.setRows(['Row 1', 'Row 2', 'Row 3']);
  gridItem.setColumns(['Column 1', 'Column 2', 'Column 3']);
  
`
      } else if (trimmedLine.includes("section") || trimmedLine.includes("header")) {
        const title = line.split(",")[0].trim()
        appsScriptCode += `  // ${title} - section header
  var sectionItem = form.addSectionHeaderItem();
  sectionItem.setTitle('${title}');
  
`
      } else if (line.trim()) {
        // Generic text field for unrecognized patterns
        const title = line.split(",")[0].trim()
        appsScriptCode += `  // ${title} - text field
  var textItem = form.addTextItem();
  textItem.setTitle('${title}');
  
`
      }
    })

    appsScriptCode += `  // Set form to accept responses and get URLs
  form.setAcceptingResponses(true);
  
  // Log the form URLs
  Logger.log('Form Edit URL: ' + form.getEditUrl());
  Logger.log('Form Published URL: ' + form.getPublishedUrl());
  
  return form;
}`

    return appsScriptCode
  }

  const handleGenerate = () => {
    if (!formDescription.trim()) {
      toast({
        title: "No input provided",
        description: "Please paste your form description first.",
        variant: "destructive",
      })
      return
    }

    setIsGenerating(true)

    // Simulate processing time
    setTimeout(() => {
      const code = parseFormDescription(formDescription)
      setGeneratedCode(code)
      setIsGenerating(false)
      toast({
        title: "Code generated!",
        description: "Your Google Apps Script code is ready to use.",
      })
    }, 1000)
  }

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(generatedCode)
      toast({
        title: "Copied!",
        description: "Apps Script code copied to clipboard.",
      })
    } catch (err) {
      toast({
        title: "Copy failed",
        description: "Please select and copy the code manually.",
        variant: "destructive",
      })
    }
  }

  const exampleText = `Name field, required, short answer
Email address, required, email validation
Age field, numeric input
Favorite color, multiple choice: red, blue, green, yellow
Hobbies, checkboxes: reading, sports, music, travel
Country, dropdown: USA, Canada, UK, Australia
Comments, paragraph text
Satisfaction rating, rating 1-5 stars
Experience scale, scale 1-10
Event date, date picker
Meeting time, time picker
Contact preferences, grid
Personal Information, section header`

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4 py-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <FileText className="h-8 w-8 text-blue-600" />
            <Code2 className="h-8 w-8 text-indigo-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Form to Apps Script Converter</h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Convert natural language form descriptions into Google Apps Script code that creates forms programmatically
          </p>
          <Badge variant="secondary" className="text-sm">
            <Sparkles className="h-3 w-3 mr-1" />
            AI-Powered Conversion
          </Badge>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Input Section */}
          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Form Description
              </CardTitle>
              <CardDescription>
                Paste your form description in natural language. Each line should describe a field.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder={exampleText}
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                className="min-h-[300px] font-mono text-sm"
              />

              <div className="space-y-2">
                <h4 className="font-medium text-sm text-gray-700 dark:text-gray-300">Supported field types:</h4>
                <div className="flex flex-wrap gap-1">
                  {[
                    "Name/Text fields",
                    "Email validation",
                    "Numeric input",
                    "Multiple choice",
                    "Checkboxes",
                    "Dropdown lists",
                    "Paragraph text",
                    "Linear scales",
                    "Rating items",
                    "Date picker",
                    "Time picker",
                    "Grid items",
                    "Section headers",
                  ].map((type) => (
                    <Badge key={type} variant="outline" className="text-xs">
                      {type}
                    </Badge>
                  ))}
                </div>
              </div>

              <Button onClick={handleGenerate} disabled={isGenerating} className="w-full" size="lg">
                {isGenerating ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Code2 className="h-4 w-4 mr-2" />
                    Generate Apps Script
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Output Section */}
          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Code2 className="h-5 w-5" />
                Generated Apps Script Code
              </CardTitle>
              <CardDescription>Copy this code to Google Apps Script and run the createForm() function.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {generatedCode ? (
                <>
                  <div className="relative">
                    <pre className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg overflow-x-auto text-sm font-mono max-h-[400px] overflow-y-auto">
                      <code>{generatedCode}</code>
                    </pre>
                    <Button
                      onClick={handleCopyCode}
                      size="sm"
                      variant="outline"
                      className="absolute top-2 right-2 bg-transparent"
                    >
                      <Copy className="h-3 w-3 mr-1" />
                      Copy
                    </Button>
                  </div>

                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                    <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">How to use:</h4>
                    <ol className="text-sm text-blue-800 dark:text-blue-200 space-y-1 list-decimal list-inside">
                      <li>Open Google Apps Script (script.google.com)</li>
                      <li>Create a new project</li>
                      <li>Paste the generated code</li>
                      <li>Run the createForm() function</li>
                      <li>Check the logs for your form URL</li>
                    </ol>
                  </div>
                </>
              ) : (
                <div className="bg-gray-50 dark:bg-gray-800 p-8 rounded-lg text-center">
                  <Code2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">Generated Apps Script code will appear here</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>Example Input Format</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
              <pre className="text-sm font-mono whitespace-pre-wrap">{exampleText}</pre>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
              Each line describes a form field. The tool recognizes patterns like "required", "multiple choice:",
              "checkboxes:", "dropdown:", "numeric", "email", "rating", "scale", "grid", "section", etc.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
