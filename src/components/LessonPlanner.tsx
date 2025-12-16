import React, { useState, useEffect } from "react";
import { useLessonStore } from "../state/lessonStore";
import { INDIAN_LANGUAGES } from "../data/languages";
import { getTopicsForGradeAndSubject } from "../data/ncertIndex";
import VoiceInputButton from "./ui/VoiceInputButton";

const LessonPlanner = () => {
  const [subject, setSubject] = useState("mathematics");
  const [topic, setTopic] = useState("");
  const [gradeLevel, setGradeLevel] = useState("5");
  const [lessonLanguage, setLessonLanguage] = useState("English");
  const [loading, setLoading] = useState(false);
  const [lesson, setLesson] = useState(null);
  const [error, setError] = useState(null);

  const setStoreLesson = useLessonStore((state: any) => state.setLesson);
  const startTeaching = useLessonStore((state: any) => state.startTeaching);

  // Get available topics based on grade and subject
  const availableTopics = getTopicsForGradeAndSubject(gradeLevel, subject);

  // Clear topic when grade or subject changes
  useEffect(() => {
    setTopic("");
  }, [gradeLevel, subject]);

  const subjects = [
    { value: "mathematics", label: "Mathematics" },
    { value: "science", label: "Science" },
    { value: "english", label: "English" },
    { value: "social-studies", label: "Social Studies" },
    { value: "history", label: "History" },
    { value: "geography", label: "Geography" },
  ];

  const grades = ["1", "2", "3", "4", "5", "6", "7", "8"];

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
    setLesson(null);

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
      setLesson(data.lesson);
      setStoreLesson(data.lesson); // Update global store
    } catch (err) {
      console.error(err);
      setError("Failed to generate lesson. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleStartTeaching = () => {
    startTeaching();
    const demoSection = document.getElementById('demo');
    if (demoSection) {
      demoSection.scrollIntoView({ behavior: 'smooth' });
    }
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

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Subject</label>
                <div className="relative">
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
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
                    onChange={(e) => setLessonLanguage(e.target.value)}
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
                    onChange={(e) => setGradeLevel(e.target.value)}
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
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder={!gradeLevel || !subject ? "Select grade and subject first" : "Search or type any topic..."}
                    disabled={!gradeLevel || !subject}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 pr-12 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2">
                    <VoiceInputButton
                      onTranscript={(text) => setTopic((prev) => prev ? `${prev} ${text}` : text)}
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
            {lesson ? (
              <>
                <div className="p-8 space-y-8 overflow-y-auto max-h-[800px] flex-grow">
                  <div className="border-b border-slate-200 pb-6">
                    <h3 className="text-2xl font-bold text-slate-900 mb-3">{lesson.title}</h3>
                    <div className="flex flex-wrap gap-4 text-sm text-slate-500 font-medium">
                      <span className="bg-white px-3 py-1 rounded-full border border-slate-200">
                        <i className="fas fa-clock mr-2"></i>
                        {lesson.estimatedTime || "45 mins"}
                      </span>
                      <span className="bg-white px-3 py-1 rounded-full border border-slate-200">
                        <i className="fas fa-users mr-2"></i>Grade{" "}
                        {lesson.gradeLevel}
                      </span>
                      <span className="bg-white px-3 py-1 rounded-full border border-slate-200">
                        <i className="fas fa-book mr-2"></i>
                        {subject.charAt(0).toUpperCase() + subject.slice(1)}
                      </span>
                    </div>
                  </div>

                  {/* Start Teaching Button */}
                  <button
                    onClick={handleStartTeaching}
                    className="w-full bg-white border-2 border-slate-900 text-slate-900 hover:bg-slate-900 hover:text-white py-4 rounded-xl font-bold transition-all flex items-center justify-center text-lg group"
                  >
                    <i className="fas fa-chalkboard-teacher mr-3 group-hover:scale-110 transition-transform"></i>
                    Start Teaching This Lesson
                  </button>

                  <div className="space-y-6">
                    <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                      <h4 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
                        <i className="fas fa-target mr-3 text-slate-500"></i>Learning Objectives
                      </h4>
                      <ul className="space-y-2">
                        {lesson.objectives &&
                          lesson.objectives.map((obj, idx) => (
                            <li key={idx} className="text-slate-600 flex items-start">
                              <span className="mr-2">•</span> {obj}
                            </li>
                          ))}
                      </ul>
                    </div>

                    <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                      <h4 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
                        <i className="fas fa-play mr-3 text-slate-500"></i>Introduction
                      </h4>
                      <p className="text-slate-600 leading-relaxed">
                        {lesson.introduction}
                      </p>
                    </div>

                    <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                      <h4 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
                        <i className="fas fa-book-open mr-3 text-slate-500"></i>Lesson Content
                      </h4>
                      {lesson.content &&
                        lesson.content.map((section, idx) => (
                          <div key={idx} className="mb-6 last:mb-0">
                            <h5 className="text-md font-bold text-slate-800 mb-2">
                              {section.title}
                            </h5>
                            <div className="text-slate-600 leading-relaxed whitespace-pre-line">
                              {section.content}
                            </div>
                          </div>
                        ))}
                    </div>

                    <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                      <h4 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
                        <i className="fas fa-hands-helping mr-3 text-slate-500"></i>Activities
                      </h4>
                      <div className="space-y-4">
                        {lesson.activities &&
                          lesson.activities.map((activity, idx) => (
                            <div key={idx} className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                              <div className="flex justify-between items-start mb-2">
                                <h5 className="font-bold text-slate-800">
                                  {activity.title}
                                </h5>
                                <span className="text-xs font-bold text-slate-500 bg-white px-2 py-1 rounded border border-slate-100">
                                  {activity.duration}
                                </span>
                              </div>
                              <p className="text-sm text-slate-600">
                                {activity.description}
                              </p>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                </div>
              </>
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
