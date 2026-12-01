// Written / prepared event coaching. Section outlines follow the 2026-27 DECA Guide;
// coaching notes are original. Always check the official guidelines before submitting.
export const WRITTEN = {
  'Operations Research': {
    events: ['BOR', 'BMOR', 'FOR', 'HTOR', 'SEOR'],
    format: '20 numbered pages max (title page and table of contents not counted). Written entry 100 pts + presentation 100 pts. 15-minute presentation including judge questions.',
    topic: '2026-27 topic: work with a local business to study what drives customer loyalty and repeat engagement, then build a strategic plan to improve retention (loyalty programs, personalization, relationship-building).',
    sections: [
      ['I. Executive Summary', 10, 'One to three pages. Write it last. Hit the business, the research question, the top finding and the plan in that order.', ['State the loyalty problem in one sentence', 'Name your research methods', 'Give the single most important finding with a number', 'Summarize the plan and budget']],
      ['II. Introduction', 8, 'Describe the business: products, mission, target market and current strategy. Judges should picture the business clearly.', ['Who are their current repeat customers?', 'What does the business already do for loyalty?', 'Why does retention matter for them financially?']],
      ['III. Research Methods', 16, 'Two scored items: why you chose your methods, and how well you executed them. Mix primary and secondary research.', ['Customer survey (aim for 100+ responses)', 'Owner/manager interview', 'Competitor loyalty program review', 'Explain sample size and how data was collected']],
      ['IV. Findings and Conclusions', 16, 'Tie every finding back to your research questions. Use charts with your own numbers.', ['Lead with the finding that drives your plan', 'One chart per key finding', 'Conclusions must follow from the data, not from opinion']],
      ['V. Proposed Strategic Plan', 36, 'The biggest section: objectives with rationale, activities with timelines, and KPIs. Make it specific enough to start next week.', ['3 to 4 SMART objectives', 'Activities with owners and dates', 'KPIs such as repeat-visit rate, retention rate, customer lifetime value']],
      ['VI. Proposed Budget', 8, 'Cost every activity, explain the rationale and show expected ROI.', ['Itemized costs', 'Expected revenue gain from retention', 'Simple ROI or payback period']],
      ['Professional Standards', 6, 'Professional layout, business language, correct grammar.', ['Consistent fonts and headings', 'Number every page in sequence', 'Proofread twice']],
    ],
  },
  'Project Management': {
    events: ['PMBS', 'PMCD', 'PMCA', 'PMCG', 'PMFL', 'PMSP'],
    format: '20 numbered pages max. Written entry 100 pts + presentation 100 pts. 15-minute presentation as project managers.',
    topic: 'Projects must be real and carried out this year. Judges reward originality, so do not just update last year’s chapter project.',
    sections: [
      ['I. Executive Summary', 10, 'One to three pages covering the whole project.', ['Problem or opportunity', 'Goal and result in numbers', 'What you would do differently']],
      ['II. Initiating', 10, 'Define the need and the scope with depth and real-world relevance.', ['Why this project, why now', 'Clear in-scope and out-of-scope list', 'Stakeholders']],
      ['III. Planning and Organizing', 20, 'Goals, HR plan, schedule, quality, risk and budget, all connected and justified.', ['Work breakdown structure', 'Gantt chart', 'Risk table with responses', 'Budget vs. actual plan']],
      ['IV. Execution', 20, 'Tell the story of how the plan was carried out, including team coordination and decisions made on the fly.', ['Photos and evidence in the appendix', 'Show a real decision point and how you handled it']],
      ['V. Monitoring and Controlling', 10, 'Show checkpoints, feedback and data used to stay on track.', ['Status meeting notes', 'Variance from schedule and budget', 'Corrective actions taken']],
      ['VI. Closing the Project', 20, 'Evaluate success with metrics, capture lessons learned and make forward-looking recommendations.', ['Results vs. goals table', 'Lessons learned', 'Recommendations for next year']],
      ['Professional Standards', 10, 'Professional layout, business language, correct grammar.', ['Page numbers in sequence', 'No separator pages between sections']],
    ],
  },
  'Entrepreneurship Written': {
    events: ['EBG', 'EFB', 'EIB', 'IBP'],
    format: '20 numbered pages max. Written entry 100 pts + presentation 100 pts. 15-minute presentation.',
    topic: 'Outlines differ by event. Independent and International Business Plans follow a lean-canvas style outline; Franchise and Business Growth follow a traditional plan outline.',
    outlines: {
      EIB: ['Executive Summary', 'Problem & Business Opportunity', 'Customer Segments & Channels', 'Unique Value Proposition & Competitive Advantage', 'Solution', 'Revenue Model & Key Metrics', 'Cost Structure', 'Detailed Financials', 'Conclusion & Financing Request', 'Bibliography', 'Appendix'],
      IBP: ['Executive Summary', 'Analysis of the International Business Situation', 'Problem & Business Opportunity', 'Customer Segments & Channels', 'Unique Value Proposition & Competitive Advantage', 'Solution', 'Revenue & Key Metrics', 'Detailed Financials', 'Conclusion & Financing Request', 'Bibliography', 'Appendix'],
      EFB: ['Executive Summary', 'Business History, Background and Objectives', 'Business Environment', 'Products and/or Services', 'Present Market', 'Competition', 'Marketing Plan', 'Management and Organization', 'Business Resources', 'Financial Plan and Data', 'Conclusion', 'Bibliography', 'Appendix'],
      EBG: ['Executive Summary', 'Introduction', 'SWOT Analysis', 'Five-Year Plan to Grow and Expand the Business', 'Financing Plan', 'Conclusion', 'Bibliography', 'Appendix'],
    },
    tips: ['Financials win or lose these events: build a 3-year projected income statement, cash flow and balance sheet from real cost research.', 'Make the financing request specific: how much, what for, what the investor gets.', 'Talk to real customers and include the evidence.', 'Every claim about market size needs a cited source.'],
  },
  'Entrepreneurship Pitch Deck': {
    events: ['EIP', 'ESB'],
    format: '20 slides max, 16:9, numbered starting with the title slide. 15-minute presentation.',
    outlines: {
      EIP: ['Overview', 'Business Opportunity', 'Customer Segments', 'Unique Value Proposition', 'Solution', 'Conclusion', 'Bibliography', 'Appendix'],
      ESB: ['Overview & Business Concept', 'Problem & Business Opportunity', 'Customer Segments & Channels', 'Unique Value Proposition & Competitive Advantage', 'Solution', 'Revenue & Key Metrics', 'Conclusion & Financial Request', 'Bibliography', 'Appendix'],
    },
    tips: ['One idea per slide. If a slide needs a paragraph, it needs to be split.', 'Show customer evidence early: interviews, surveys, pre-orders.', 'Practice the deck as a story: problem, who has it, your fix, why you win, the ask.'],
  },
  'Integrated Marketing Campaign': {
    events: ['IMCE', 'IMCP', 'IMCS'],
    format: '20 slides max. Presentation evaluation 100 pts. 15-minute presentation. Includes a cluster exam.',
    outlines: { IMC: ['Overview', 'Description of the Event, Product or Service and Its Company', 'Campaign Objectives', 'Campaign Target Market', 'Research, Insights, Connection to the Campaign', 'Campaign Strategy, Activities and Schedule', 'Proposed Budget', 'Impact and Measurement', 'Bibliography', 'Appendix'] },
    tips: ['Every channel should push one consistent message. Show how they connect.', 'Objectives must be measurable: “increase ticket sales 15% by May 1.”', 'Mock up real creative: posts, posters, emails.', 'Tie each budget line to an objective and a metric.'],
  },
  'Professional Selling & Consulting': {
    events: ['PSE', 'HTPS', 'FCE'],
    format: 'Presentation evaluation 100 pts, weighted twice the exam. Includes a cluster exam.',
    tips: ['Open by building rapport and asking discovery questions. Do not pitch in the first minute.', 'Convert every feature into a benefit for THIS buyer.', 'Prepare answers for the three most likely objections.', 'Close with a clear next step: a trial, a contract or a follow-up meeting.', 'For Financial Consulting, explain options and tradeoffs instead of pushing one product.'],
  },
};

export const PENALTY = {
  written: [
    ['Statement of Assurances and Academic Integrity signed by all participants and the advisor (physical or digital signatures, not typed names)', 15],
    ['20 pages max, not counting title page and table of contents', '5 per page over'],
    ['Pages numbered in sequence from the executive summary through the appendix, with no separator pages', 5],
    ['Follows the event outline (extra subsections are allowed)', 5],
    ['Typed, 8½ x 11 page size, no handwritten corrections or charts', 5],
  ],
  deck: [
    ['Statement of Assurances and Academic Integrity signed and turned in with the deck', 15],
    ['20 slides max', '5 per slide over'],
    ['Slides numbered in sequence from the title slide through the appendix', 5],
    ['Follows the event outline', 5],
    ['Typed, 16:9 aspect ratio, nothing handwritten', 5],
  ],
};
