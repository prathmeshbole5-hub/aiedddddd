import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useLessonStore } from "../state/lessonStore";
import { INDIAN_LANGUAGES } from "../data/languages";
import { getTopicsForGradeAndSubject } from "../data/ncertIndex";
import VoiceInputButton from "./ui/VoiceInputButton";

const LessonPlanner = () => {
  const navigate = useNavigate();
  
  // Persistent State
  const subject = useLessonStore((state: any) => state.subject);
  const topic = useLessonStore((state: any) => state.topic);
  const gradeLevel = useLessonStore((state: any) => state.gradeLevel);
  const lessonLanguage = useLessonStore((state: any) => state.lessonLanguage);
  const currentLesson = useLessonStore((state: any) => state.currentLesson);

  // Actions
  const setInputs = useLessonStore((state: any) => state.setInputs);
  const resetInputs = useLessonStore((state: any) => state.resetInputs);
  const setStoreLesson = useLessonStore((state: any) => state.setLesson);
  const startTeaching = useLessonStore((state: any) => state.startTeaching);

  const [loading, setLoading] = useState(false);
  // const [lesson, setLesson] = useState(null); // Removed local state
  const [error, setError] = useState(null);

  // Get available topics based on grade and subject
  const availableTopics = getTopicsForGradeAndSubject(gradeLevel, subject);

  // Clear topic when grade or subject changes
  // Clear topic when grade or subject changes -- logic moved to manual user control or handled by store reset/updates
  // Removing auto-clear to support persistence as requested
  /* useEffect(() => {
    setTopic("");
  }, [gradeLevel, subject]); */

  const subjects = [
    { value: "mathematics", label: "Mathematics" },
    { value: "science", label: "Science" },
    { value: "english", label: "English" },
    { value: "social-studies", label: "Social Studies" },
    { value: "history", label: "History" },
    { value: "geography", label: "Geography" },
  ];

  const grades = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];

  const culturalContexts = {
    mathematics: {
      themes: [
        "village markets",
        "festivals",
        "farming",
        "traditional crafts",
        "family gatherings",
      ],
      examples: [
        "counting mangoes",
        "dividing sweets",
        "measuring fields",
        "calculating festival expenses",
      ],
      culturalElements: [
        "rupees",
        "kilograms",
        "traditional units",
        "village measurements",
      ],
    },
    science: {
      themes: [
        "local plants",
        "weather patterns",
        "traditional farming",
        "natural resources",
        "environmental wisdom",
      ],
      examples: [
        "neem tree benefits",
        "rainfall patterns",
        "soil types",
        "water conservation",
      ],
      culturalElements: [
        "traditional knowledge",
        "local biodiversity",
        "sustainable practices",
      ],
    },
    english: {
      themes: [
        "family stories",
        "village life",
        "festivals",
        "traditions",
        "community events",
      ],
      examples: [
        "describing festivals",
        "writing letters home",
        "telling folk tales",
        "explaining traditions",
      ],
      culturalElements: [
        "regional expressions",
        "family relationships",
        "cultural celebrations",
      ],
    },
    "social-studies": {
      themes: [
        "local history",
        "community leaders",
        "traditional governance",
        "cultural heritage",
        "regional geography",
      ],
      examples: [
        "village panchayat",
        "local heroes",
        "traditional festivals",
        "regional crafts",
      ],
      culturalElements: [
        "community values",
        "traditional systems",
        "cultural identity",
      ],
    },
    history: {
      themes: [
        "freedom fighters",
        "local legends",
        "traditional rulers",
        "cultural movements",
        "regional heritage",
      ],
      examples: [
        "local freedom fighters",
        "traditional kingdoms",
        "cultural renaissance",
        "regional movements",
      ],
      culturalElements: [
        "regional pride",
        "cultural heritage",
        "traditional wisdom",
      ],
    },
    geography: {
      themes: [
        "local geography",
        "regional resources",
        "traditional settlements",
        "natural features",
        "cultural landscapes",
      ],
      examples: [
        "village layout",
        "local rivers",
        "regional crops",
        "traditional architecture",
      ],
      culturalElements: [
        "regional identity",
        "environmental wisdom",
        "cultural geography",
      ],
    },
  };

  const gradeLevelsConfig = {
    1: { complexity: "basic", vocabulary: "simple", concepts: "fundamental" },
    2: { complexity: "basic", vocabulary: "simple", concepts: "fundamental" },
    3: {
      complexity: "intermediate",
      vocabulary: "moderate",
      concepts: "building",
    },
    4: {
      complexity: "intermediate",
      vocabulary: "moderate",
      concepts: "building",
    },
    5: {
      complexity: "intermediate",
      vocabulary: "moderate",
      concepts: "building",
    },
    6: { complexity: "advanced", vocabulary: "complex", concepts: "abstract" },
    7: { complexity: "advanced", vocabulary: "complex", concepts: "abstract" },
    8: { complexity: "advanced", vocabulary: "complex", concepts: "abstract" },
  };

  const generateLesson = async () => {
    if (!topic.trim()) {
      setError("Please enter a topic");
      return;
    }

    setLoading(true);
    setError(null);
    // setLesson(null); // Removed local state

    try {
      const response = await fetch('/api/generate-lesson', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subject,
          topic,
          gradeLevel,
          language: lessonLanguage,
          culturalContext: culturalContexts[subject],
          gradeConfig: gradeLevelsConfig[gradeLevel]
        })
      });

      if (!response.ok) {
        throw new Error('Failed to generate lesson');
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate lesson");
      }

      setStoreLesson(data.lesson);
    } catch (err: any) {
      console.error("Error generating lesson:", err);
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleStartTeaching = () => {
    startTeaching();
    navigate('/demo');
  };

  return (
    <section id="lesson-planner" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            AI Lesson Planner
          </h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Create culturally relevant, personalized lesson plans in seconds.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Input Section */}
          <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm h-fit">
            <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
              <i className="fas fa-pencil-alt mr-3 text-slate-900"></i>{" "}
              Plan Your Lesson
            </h3>

            {/* Clear Form Button */}
            <div className="flex justify-end mb-4">
              <button
                onClick={() => {
                  if (window.confirm("Are you sure you want to clear all fields?")) {
                    resetInputs();
                    // setLesson(null);
                  }
                }}
                className="text-sm text-red-500 hover:text-red-700 font-medium flex items-center"
              >
                <i className="fas fa-trash-alt mr-2"></i> Clear Form
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Subject</label>
                <div className="relative">
                  <select
                    value={subject}
                    onChange={(e) => setInputs({ subject: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 appearance-none focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all font-medium"
                  >
                    {subjects.map((sub) => (
                      <option key={sub.value} value={sub.value}>
                        {sub.label}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                    <i className="fas fa-chevron-down text-xs"></i>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Language</label>
                <div className="relative">
                  <select
                    value={lessonLanguage}
                    onChange={(e) => setInputs({ lessonLanguage: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 appearance-none focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all font-medium"
                  >
                    {INDIAN_LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.name}>
                        {lang.name}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                    <i className="fas fa-chevron-down text-xs"></i>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Grade Level</label>
                <div className="relative">
                  <select
                    value={gradeLevel}
                    onChange={(e) => setInputs({ gradeLevel: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 appearance-none focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all font-medium"
                  >
                    {grades.map((grade) => (
                      <option key={grade} value={grade}>
                        Grade {grade}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                    <i className="fas fa-chevron-down text-xs"></i>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Topic</label>
                <div className="relative">
                  <input
                    list="lesson-topics"
                    type="text"
                    value={topic}
                    onChange={(e) => setInputs({ topic: e.target.value })}
                    placeholder={!gradeLevel || !subject ? "Select grade and subject first" : "Search or type any topic..."}
                    disabled={!gradeLevel || !subject}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 pr-12 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2">
                    <VoiceInputButton
                      onTranscript={(text) => setInputs({ topic: topic ? `${topic} ${text}` : text })}
                      language="en-US"
                    />
                  </div>
                  <datalist id="lesson-topics">
                    {availableTopics.map((chapter, index) => (
                      <option key={index} value={chapter} />
                    ))}
                  </datalist>
                </div>
              </div>

              {error && <div className="text-red-500 text-sm">{error}</div>}

              <button
                onClick={generateLesson}
                disabled={loading}
                className={`w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg hover:translate-y-px flex items-center justify-center ${loading ? "opacity-75 cursor-not-allowed" : ""
                  }`}
              >
                {loading ? (
                  <>
                    <i className="fas fa-spinner fa-spin mr-2"></i> Generating...
                  </>
                ) : (
                  <>
                    <i className="fas fa-magic mr-2"></i> Generate Lesson
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Output Section */}
          <div className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden min-h-[500px] flex flex-col">
            {currentLesson ? (
              <>
                {currentLesson && (
                  <div className="bg-white rounded-2xl p-8 border border-slate-100 shadow-sm animate-fade-in relative transition-all duration-300">

                    {/* Header Action Bar */}
                    <div className="flex justify-between items-start mb-8 pb-6 border-b border-slate-100">
                      <div>
                        <h3 className="text-2xl font-bold text-slate-900 mb-2">{currentLesson.title}</h3>
                        <div className="flex flex-wrap gap-2">
                          <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-bold uppercase tracking-wider">
                            {currentLesson.subject}
                          </span>
                          <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-bold uppercase tracking-wider">
                            Grade {currentLesson.gradeLevel}
                          </span>
                          <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-bold uppercase tracking-wider">
                            {currentLesson.estimatedTime}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            const blob = new Blob([JSON.stringify(currentLesson, null, 2)], { type: 'application/json' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `lesson-${currentLesson.title.replace(/\s+/g, '-').toLowerCase()}.json`;
                            a.click();
                          }}
                          className="p-2 text-slate-400 hover:text-slate-900 transition-colors"
                          title="Export JSON"
                        >
                          <i className="fas fa-download"></i>
                        </button>
                      </div>
                    </div>

                    <div className="prose prose-slate max-w-none">
                      <div className="mb-8">
                        <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-3 flex items-center">
                          <i className="fas fa-bullseye text-red-500 mr-2"></i> Learning Objectives
                        </h4>
                        <ul className="grid md:grid-cols-2 gap-2">
                          {currentLesson.objectives?.map((obj: string, i: number) => (
                            <li key={i} className="flex items-start bg-slate-50 dark:bg-slate-800 p-3 rounded-lg text-sm text-slate-700 dark:text-slate-200">
                              <span className="w-5 h-5 rounded-full bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 flex items-center justify-center mr-2 text-xs font-bold text-slate-800 dark:text-slate-100 shrink-0">{i + 1}</span>
                              {obj}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mb-8 p-6 bg-slate-50 rounded-xl border border-slate-100">
                        <h4 className="text-lg font-bold text-slate-800 mb-3 flex items-center">
                          <i className="fas fa-lightbulb text-yellow-500 mr-2"></i> Introduction
                        </h4>
                        <p className="text-slate-700 leading-relaxed italic border-l-4 border-yellow-300 pl-4 py-1">
                          "{currentLesson.introduction}"
                        </p>
                      </div>

                      <div className="space-y-6">
                        {currentLesson.content?.map((section: any, i: number) => (
                          <div key={i} className="group hover:bg-slate-50 p-4 rounded-xl transition-colors border border-transparent hover:border-slate-100">
                            <h4 className="text-lg font-bold text-slate-900 mb-2 flex items-center">
                              <span className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center mr-3 text-sm">{i + 1}</span>
                              {section.title}
                            </h4>
                            <div className="pl-11">
                              <p className="text-slate-600 mb-4 leading-relaxed">{section.content}</p>
                              {section.activity && (
                                <div className="bg-blue-50 p-4 rounded-lg text-sm border border-blue-100">
                                  <strong className="text-blue-800 block mb-1 uppercase text-xs tracking-wider">Class Activity</strong>
                                  <p className="text-blue-700">{section.activity}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>


                      <div className="mt-8 pt-8 border-t border-slate-100">
                        <h4 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                          <i className="fas fa-tasks text-green-500 mr-2"></i> Assessment
                        </h4>
                        <div className="grid md:grid-cols-2 gap-4">
                          {(Array.isArray(currentLesson.assessment)
                            ? currentLesson.assessment
                            : (currentLesson.assessment?.summative || [])
                          ).map((q: string, i: number) => (
                            <div key={i} className="flex gap-3 p-4 border border-slate-200 rounded-xl bg-white">
                              <span className="text-slate-300 font-bold text-xl">Q{i + 1}</span>
                              <p className="text-sm font-medium text-slate-700 pt-1">{q}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Start Teaching Action */}
                    <div className="mt-12 sticky bottom-4 z-20 flex justify-center">
                      <button
                        onClick={handleStartTeaching}
                        className="bg-slate-900 text-white px-8 py-4 rounded-full font-bold shadow-2xl hover:bg-slate-800 hover:scale-105 transition-all flex items-center group ring-4 ring-white"
                      >
                        <span className="bg-white text-slate-900 w-8 h-8 rounded-full flex items-center justify-center mr-3 group-hover:rotate-12 transition-transform">
                          <i className="fas fa-chalkboard-teacher"></i>
                        </span>
                        Start Teaching This Lesson
                        <i className="fas fa-arrow-right ml-3 group-hover:translate-x-1 transition-transform"></i>
                      </button>
                    </div>

                  </div>
                )}          </>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-8 text-center text-slate-400 space-y-4">
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-sm">
                  <i className="fas fa-chalkboard-teacher text-3xl opacity-20"></i>
                </div>
                <div>
                  <p className="text-lg font-medium text-slate-600">
                    Your personalized lesson plan will appear here
                  </p>
                  <p className="text-sm mt-1">
                    Select a subject and topic to get started
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default LessonPlanner;
