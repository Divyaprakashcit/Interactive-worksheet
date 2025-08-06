"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/use-toast"
import StressSymptomChecklist from "./worksheets/stress-symptom-checklist"
import DailyStressors from "./worksheets/daily-stressors"
import StressManagementPlan from "./worksheets/stress-management-plan"
import StressfulLifeEvents from "./worksheets/stressful-life-events"
import ResilientMindset from "./worksheets/resilient-mindset"
import PerspectiveTool from "./worksheets/perspective-tool"
import HealthySelfTalk from "./worksheets/healthy-self-talk"

export default function WorksheetContainer() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [activeTab, setActiveTab] = useState("stress-symptom-checklist") // NEW STATE

  const [worksheetData, setWorksheetData] = useState({
    stressSymptomChecklist: {},
    dailyStressors: {},
    stressManagementPlan: {},
    stressfulLifeEvents: {},
    resilientMindset: {},
    perspectiveTool: {},
    healthySelfTalk: {},
  })

  const updateWorksheetData = (section: string, data: any) => {
    setWorksheetData((prev) => ({
      ...prev,
      [section]: data,
    }))
  }

  const [savedFilename, setSavedFilename] = useState("")

  const handleSubmit = async () => {
    setIsSubmitting(true)
    try {
      const response = await fetch("http://localhost:8000/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(worksheetData),
      })

      if (response.ok) {
        const result = await response.json()
        setSavedFilename(result.filename)

        toast({
          title: "Success!",
          description: "Your responses have been saved successfully.",
        })
      } else {
        throw new Error("Failed to save responses")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "There was a problem saving your responses.",
        variant: "destructive",
      })
      console.error("Error saving responses:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleGenerateReport = async () => {
    if (!savedFilename) {
      toast({
        title: "Error",
        description: "Please save your responses first.",
        variant: "destructive",
      })
      return
    }

    try {
      const response = await fetch(`http://localhost:8000/report/${savedFilename}`)

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement("a")
        link.href = url
        link.download = "WorkplaceEQ_Report.pdf"
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)

        toast({
          title: "Success!",
          description: "Your PDF report has been downloaded.",
        })
      } else {
        throw new Error("Failed to generate PDF")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "There was a problem generating your PDF report.",
        variant: "destructive",
      })
      console.error("Error generating PDF:", error)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <Tabs
        defaultValue="stress-symptom-checklist"
        onValueChange={(val) => setActiveTab(val)} // TRACK ACTIVE TAB
      >
        <TabsList className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 mb-6">
          <TabsTrigger value="stress-symptom-checklist">Stress Symptom Checklist</TabsTrigger>
          <TabsTrigger value="daily-stressors">Daily Stressors</TabsTrigger>
          <TabsTrigger value="stress-management-plan">Stress Management Plan</TabsTrigger>
          <TabsTrigger value="stressful-life-events">Stressful Life Events</TabsTrigger>
          <TabsTrigger value="resilient-mindset">Resilient Mindset</TabsTrigger>
          <TabsTrigger value="perspective-tool">Perspective Tool</TabsTrigger>
          <TabsTrigger value="healthy-self-talk">Healthy Self-Talk</TabsTrigger>
        </TabsList>

        <TabsContent value="stress-symptom-checklist">
          <StressSymptomChecklist
            data={worksheetData.stressSymptomChecklist}
            updateData={(data) => updateWorksheetData("stressSymptomChecklist", data)}
          />
        </TabsContent>

        <TabsContent value="daily-stressors">
          <DailyStressors
            data={worksheetData.dailyStressors}
            updateData={(data) => updateWorksheetData("dailyStressors", data)}
          />
        </TabsContent>

        <TabsContent value="stress-management-plan">
          <StressManagementPlan
            data={worksheetData.stressManagementPlan}
            updateData={(data) => updateWorksheetData("stressManagementPlan", data)}
          />
        </TabsContent>

        <TabsContent value="stressful-life-events">
          <StressfulLifeEvents
            data={worksheetData.stressfulLifeEvents}
            updateData={(data) => updateWorksheetData("stressfulLifeEvents", data)}
          />
        </TabsContent>

        <TabsContent value="resilient-mindset">
          <ResilientMindset
            data={worksheetData.resilientMindset}
            updateData={(data) => updateWorksheetData("resilientMindset", data)}
          />
        </TabsContent>

        <TabsContent value="perspective-tool">
          <PerspectiveTool
            data={worksheetData.perspectiveTool}
            updateData={(data) => updateWorksheetData("perspectiveTool", data)}
          />
        </TabsContent>

        <TabsContent value="healthy-self-talk">
          <HealthySelfTalk
            data={worksheetData.healthySelfTalk}
            updateData={(data) => updateWorksheetData("healthySelfTalk", data)}
          />
        </TabsContent>
      </Tabs>

      {/* Show buttons only on last tab */}
      {activeTab === "healthy-self-talk" && (
        <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-end">
          <Button onClick={handleSubmit} disabled={isSubmitting} className="bg-blue-600 hover:bg-blue-700">
            {isSubmitting ? "Saving..." : "Save Responses"}
          </Button>
          <Button
            onClick={handleGenerateReport}
            variant="outline"
            className="border-blue-600 text-blue-600 hover:bg-blue-50"
          >
            Generate PDF Report
          </Button>
        </div>
      )}
    </div>
  )
}
