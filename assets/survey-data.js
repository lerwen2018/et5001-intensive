window.ET5001_SURVEY = {
  title: "ET5001 pre-class and post-class survey",
  intro: "The same 22 items are used before Day 1 and after Day 5. It takes about 5–7 minutes. Your answers are saved only in this browser; download the CSV at the end and submit it to the course team.",
  scales: {
    agree: {
      low: "Strongly disagree",
      high: "Strongly agree",
      labels: ["Strongly disagree", "Disagree", "Neutral", "Agree", "Strongly agree"]
    },
    confidence: {
      low: "Not at all confident",
      high: "Completely confident",
      labels: ["Not at all confident", "Slightly confident", "Moderately confident", "Very confident", "Completely confident"]
    }
  },
  programmes: [
    "ACBS", "ADM", "BACF", "BFIN", "BHBA", "BIE", "BMS", "BS", "BSB", "BUS",
    "BUSS", "CBE", "CE", "CEE", "CHIN", "CS", "CSC", "DSAI", "ECDS", "ECON",
    "ECPP", "EEE", "EESS", "ELH", "HIST", "IEM", "LMS", "ME", "MS", "PPGA",
    "PSY", "SOC", "SSM", "Other / not listed"
  ],
  years: ["Year 1", "Year 2", "Year 3", "Year 4", "Postgraduate"],
  yesNo: ["Yes", "No", "Not sure"],
  sections: [
    {
      id: "environment",
      title: "Section 1: Your Views on the Environment",
      scale: "agree",
      questions: [
        "When humans interfere with nature it often produces disastrous consequences.",
        "Humans are seriously abusing the environment.",
        "If things continue on their present course, we will soon experience a major ecological catastrophe.",
        "Humans have the right to modify the natural environment to suit their needs."
      ]
    },
    {
      id: "business",
      title: "Section 2: Business & Sustainability",
      scale: "agree",
      questions: [
        "I think that businesses should consider environmental and social impacts alongside profits.",
        "I understand what a circular economy is.",
        "I try to repair or reuse products rather than buying new ones."
      ]
    },
    {
      id: "confidence",
      title: "Section 3: Your Confidence",
      scale: "confidence",
      questions: [
        "I am confident I can identify opportunities to create value or solve problems.",
        "I am confident I can develop a clear plan that outlines the key steps from idea to implementation.",
        "I am confident I can lead and motivate a team to achieve project or venture objectives.",
        "I am confident I can manage the financial resources of a project or venture."
      ]
    },
    {
      id: "future",
      title: "Section 4: Your Future Plans",
      scale: "agree",
      questions: [
        "If I had the opportunity and resources, I would like to start a venture or initiative.",
        "I feel prepared to launch a viable venture or initiative.",
        "I am determined to create a venture or initiative in the future."
      ]
    },
    {
      id: "challenges",
      title: "Section 5: How You Approach Challenges",
      scale: "agree",
      questions: [
        "I prefer to step up and get things going rather than wait for someone else to do it.",
        "I enjoy trying new and unusual activities that are not typical.",
        "I am willing to take bold action by venturing into the unknown."
      ]
    },
    {
      id: "mindset",
      title: "Section 6: Entrepreneurial Mindset",
      scale: "agree",
      questions: [
        "I am deeply committed to causes I care about and persist through setbacks to achieve meaningful results.",
        "In general, I prefer a strong emphasis on unique, one-of-a-kind approaches rather than revisiting tried and tested approaches.",
        "I adapt quickly and bounce back when things don't go as planned.",
        "When working on a project, I prioritise creating meaningful value for others over personal gain.",
        "I am confident I can build relationships and partnerships to advance a project or venture."
      ]
    }
  ]
};
