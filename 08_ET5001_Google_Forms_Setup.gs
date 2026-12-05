/**
 * ET5001 — Google Forms + Google Sheets setup
 *
 * HOW TO USE
 * 1. Go to https://script.google.com and create a new project.
 * 2. Replace Code.gs with this file.
 * 3. Run setupET5001() and authorise the script.
 * 4. Open the execution log (View → Logs) or the "ET5001 Survey Setup" sheet.
 * 5. Copy the pre-class and post-class published URLs into the course site:
 *    - either paste them into assets/config.js and redeploy, or
 *    - paste them into the facilitator dashboard and download config.js.
 *
 * The script creates:
 * - ET5001 Survey Setup (a Google Sheet with the links)
 * - ET5001 Pre-class Survey + its response spreadsheet
 * - ET5001 Post-class Survey + its response spreadsheet
 *
 * Both forms use the same 22 items and six sections as the website.
 */

const PROGRAMMES = [
  'ACBS','ADM','BACF','BFIN','BHBA','BIE','BMS','BS','BSB','BUS','BUSS',
  'CBE','CE','CEE','CHIN','CS','CSC','DSAI','ECDS','ECON','ECPP','EEE',
  'EESS','ELH','HIST','IEM','LMS','ME','MS','PPGA','PSY','SOC','SSM',
  'Other / not listed'
];

const YEARS = ['Year 1','Year 2','Year 3','Year 4','Postgraduate'];
const YES_NO = ['Yes','No','Not sure'];

const SECTIONS = [
  {
    title: 'Section 1: Your Views on the Environment',
    low: 'Strongly disagree',
    high: 'Strongly agree',
    questions: [
      'When humans interfere with nature it often produces disastrous consequences.',
      'Humans are seriously abusing the environment.',
      'If things continue on their present course, we will soon experience a major ecological catastrophe.',
      'Humans have the right to modify the natural environment to suit their needs.'
    ]
  },
  {
    title: 'Section 2: Business & Sustainability',
    low: 'Strongly disagree',
    high: 'Strongly agree',
    questions: [
      'I think that businesses should consider environmental and social impacts alongside profits.',
      'I understand what a circular economy is.',
      'I try to repair or reuse products rather than buying new ones.'
    ]
  },
  {
    title: 'Section 3: Your Confidence',
    low: 'Not at all confident',
    high: 'Completely confident',
    questions: [
      'I am confident I can identify opportunities to create value or solve problems.',
      'I am confident I can develop a clear plan that outlines the key steps from idea to implementation.',
      'I am confident I can lead and motivate a team to achieve project or venture objectives.',
      'I am confident I can manage the financial resources of a project or venture.'
    ]
  },
  {
    title: 'Section 4: Your Future Plans',
    low: 'Strongly disagree',
    high: 'Strongly agree',
    questions: [
      'If I had the opportunity and resources, I would like to start a venture or initiative.',
      'I feel prepared to launch a viable venture or initiative.',
      'I am determined to create a venture or initiative in the future.'
    ]
  },
  {
    title: 'Section 5: How You Approach Challenges',
    low: 'Strongly disagree',
    high: 'Strongly agree',
    questions: [
      'I prefer to step up and get things going rather than wait for someone else to do it.',
      'I enjoy trying new and unusual activities that are not typical.',
      'I am willing to take bold action by venturing into the unknown.'
    ]
  },
  {
    title: 'Section 6: Entrepreneurial Mindset',
    low: 'Strongly disagree',
    high: 'Strongly agree',
    questions: [
      'I am deeply committed to causes I care about and persist through setbacks to achieve meaningful results.',
      'In general, I prefer a strong emphasis on unique, one-of-a-kind approaches rather than revisiting tried and tested approaches.',
      'I adapt quickly and bounce back when things do not go as planned.',
      'When working on a project, I prioritise creating meaningful value for others over personal gain.',
      'I am confident I can build relationships and partnerships to advance a project or venture.'
    ]
  }
];

function setupET5001() {
  const setup = SpreadsheetApp.create('ET5001 Survey Setup');
  const links = setup.getSheets()[0].setName('Links');
  links.appendRow(['Item', 'Edit URL', 'Published URL', 'Responses spreadsheet']);
  links.getRange('A1:D1').setFontWeight('bold');

  const pre = createSurvey('ET5001 Pre-class Survey', 'pre');
  const post = createSurvey('ET5001 Post-class Survey', 'post');

  links.appendRow(['Pre-class survey', pre.form.getEditUrl(), pre.form.getPublishedUrl(), pre.ss.getUrl()]);
  links.appendRow(['Post-class survey', post.form.getEditUrl(), post.form.getPublishedUrl(), post.ss.getUrl()]);
  links.appendRow(['Setup sheet', setup.getUrl(), '', '']);

  const summary = [
    'ET5001 Google Forms setup complete.',
    'Pre-class published URL: ' + pre.form.getPublishedUrl(),
    'Post-class published URL: ' + post.form.getPublishedUrl(),
    'Pre responses sheet: ' + pre.ss.getUrl(),
    'Post responses sheet: ' + post.ss.getUrl(),
    'Setup sheet: ' + setup.getUrl()
  ].join('\n');
  Logger.log(summary);
  return summary;
}

function createSurvey(title, type) {
  const ss = SpreadsheetApp.create(title + ' Responses');
  const form = FormApp.create(title);
  const description = type === 'pre'
    ? 'Before Day 1. This survey gives you a baseline and helps the teaching team understand the starting point of the cohort. It takes about 5–7 minutes. Your responses are used in aggregate to improve the course and may be used for research on entrepreneurship education.'
    : 'After Day 5. Use the same 6-digit matching code as the pre-class survey so your responses can be paired anonymously. It takes about 5–7 minutes. Your responses are used in aggregate to improve the course and may be used for research on entrepreneurship education.';

  form.setTitle(title)
    .setDescription(description)
    .setCollectEmail(true)
    .setConfirmationMessage('Thank you. Your responses have been recorded.')
    .setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());

  form.addTextItem().setTitle('Name').setRequired(true);
  form.addMultipleChoiceItem().setTitle('Programme / faculty').setChoiceValues(PROGRAMMES).setRequired(true);
  form.addMultipleChoiceItem().setTitle('Year of study').setChoiceValues(YEARS).setRequired(true);
  form.addMultipleChoiceItem().setTitle('Previously taken a sustainability course?').setChoiceValues(YES_NO).setRequired(true);
  form.addMultipleChoiceItem().setTitle('Previously taken an entrepreneurship course?').setChoiceValues(YES_NO).setRequired(true);
  form.addTextItem()
    .setTitle('Anonymous matching code (6 digits)')
    .setHelpText('Create a 6-digit code you will remember and reuse for the other survey. Do not use your student ID or birthday.')
    .setRequired(true)
    .setValidation(FormApp.createTextValidation().requireTextMatchesPattern('[0-9]{6}').build());

  let questionNumber = 0;
  SECTIONS.forEach((section) => {
    form.addPageBreakItem().setTitle(section.title);
    section.questions.forEach((q) => {
      questionNumber += 1;
      form.addScaleItem()
        .setTitle('Q' + questionNumber + '. ' + q)
        .setBounds(1, 5)
        .setLabels(section.low, section.high)
        .setRequired(true);
    });
  });

  return { form, ss };
}
