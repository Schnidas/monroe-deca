// 2026-27 DECA high school competitive events (official list from deca.org/compete).
// Summaries are written for this site; always confirm details in the official guidelines.
// Fields: code, name, slug, cat, cluster, exam, people, judge, prep, time, limit, blurb

export const CLUSTERS = {
  BMA: { name: 'Business Management & Administration', color: '#f59e0b' },
  ENT: { name: 'Entrepreneurship', color: '#a855f7' },
  FIN: { name: 'Finance', color: '#22c55e' },
  HT: { name: 'Hospitality & Tourism', color: '#06b6d4' },
  MK: { name: 'Marketing', color: '#ef4444' },
  PFL: { name: 'Personal Financial Literacy', color: '#3b82f6' },
};

// Exam keys map to question banks and PI lists.
export const EXAMS = {
  core: { name: 'Business Administration Core', pis: 'core', short: 'BA Core' },
  mk: { name: 'Marketing Cluster', pis: 'mk', short: 'Marketing' },
  fin: { name: 'Finance Cluster', pis: 'fin', short: 'Finance' },
  bma: { name: 'Business Management & Administration Cluster', pis: 'bma', short: 'BMA' },
  ent: { name: 'Entrepreneurship Cluster', pis: 'ent', short: 'Entrepreneurship' },
  ht: { name: 'Hospitality & Tourism Cluster', pis: 'ht', short: 'Hospitality' },
  pfl: { name: 'Personal Financial Literacy', pis: null, short: 'PFL' },
};

// Exam blueprint: items per instructional area at the DISTRICT level (2026-27 DECA Guide).
export const BLUEPRINT = {
  core: { 'Business Law': 1, 'Communication Skills': 15, 'Customer Relations': 5, Economics: 7, 'Emotional Intelligence': 22, 'Financial Analysis': 16, 'Human Resources Management': 1, 'Information Management': 10, Marketing: 1, Operations: 11, 'Professional Development': 11 },
  bma: { 'Business Law': 5, 'Communication Skills': 7, 'Customer Relations': 2, Economics: 6, 'Emotional Intelligence': 9, Entrepreneurship: 1, 'Financial Analysis': 7, 'Human Resources Management': 1, 'Information Management': 7, 'Knowledge Management': 6, Marketing: 1, Operations: 21, 'Professional Development': 6, 'Project Management': 6, 'Quality Management': 3, 'Risk Management': 4, 'Strategic Management': 8 },
  ent: { 'Business Law': 4, 'Channel Management': 3, 'Communication Skills': 1, 'Customer Relations': 1, Economics: 3, 'Emotional Intelligence': 6, Entrepreneurship: 14, 'Financial Analysis': 10, 'Human Resources Management': 5, 'Information Management': 4, 'Market Planning': 5, Marketing: 1, 'Marketing-Information Management': 2, Operations: 13, Pricing: 2, 'Product/Service Management': 4, 'Professional Development': 5, Promotion: 6, 'Quality Management': 1, 'Risk Management': 2, Selling: 1, 'Strategic Management': 7 },
  fin: { 'Business Law': 7, 'Communication Skills': 5, 'Customer Relations': 5, Economics: 6, 'Emotional Intelligence': 9, Entrepreneurship: 1, 'Financial Analysis': 24, 'Financial-Information Management': 9, 'Human Resources Management': 1, 'Information Management': 6, Marketing: 1, Operations: 6, 'Professional Development': 13, 'Risk Management': 6, 'Strategic Management': 1 },
  ht: { 'Business Law': 3, 'Communication Skills': 5, 'Customer Relations': 8, Economics: 6, 'Emotional Intelligence': 9, Entrepreneurship: 1, 'Financial Analysis': 8, 'Human Resources Management': 2, 'Information Management': 14, 'Market Planning': 1, Marketing: 1, Operations: 13, Pricing: 1, 'Product/Service Management': 6, 'Professional Development': 8, Promotion: 2, 'Quality Management': 1, 'Risk Management': 1, Selling: 7, 'Strategic Management': 3 },
  mk: { 'Business Law': 2, 'Channel Management': 5, 'Communication Skills': 5, 'Customer Relations': 2, Economics: 6, 'Emotional Intelligence': 9, Entrepreneurship: 1, 'Financial Analysis': 6, 'Human Resources Management': 1, 'Information Management': 5, 'Market Planning': 4, Marketing: 1, 'Marketing-Information Management': 11, Operations: 6, Pricing: 3, 'Product/Service Management': 11, 'Professional Development': 6, Promotion: 9, Selling: 6, 'Strategic Management': 1 },
  pfl: { 'Earning Income': 25, Spending: 14, Saving: 15, Investing: 15, 'Managing Credit': 16, 'Managing Risk': 15 },
};

const SERIES = ['2 role-plays (3rd for finalists)', '10 min', '10 min'];
const TDM = ['1 case study (2nd for finalists)', '30 min', '15 min'];
const PBA = ['1 role-play (2nd for finalists)', '10 min', '10 min'];
const PLAN = (j) => [j, '', '15 min'];

// [code, name, slug, category, cluster, exam, participants, judge, prep, time, limit, blurb]
const RAW = [
  // Principles of Business Administration (first-year members)
  ['PBM', 'Principles of Business Management and Administration', 'principles-of-business-management-and-administration', 'Principles', 'BMA', 'core', '1', ...PBA, '', 'First-year event. Role-plays pull from admin services, general management, HR and operations concepts.'],
  ['PEN', 'Principles of Entrepreneurship', 'principles-of-entrepreneurship', 'Principles', 'ENT', 'core', '1', ...PBA, '', 'First-year event built around the problems small-business owners and founders run into.'],
  ['PFN', 'Principles of Finance', 'principles-of-finance', 'Principles', 'FIN', 'core', '1', ...PBA, '', 'First-year event covering accounting, banking, insurance, securities and investing concepts.'],
  ['PHT', 'Principles of Hospitality and Tourism', 'principles-of-hospitality', 'Principles', 'HT', 'core', '1', ...PBA, '', 'First-year event set in hotels, restaurants and travel businesses.'],
  ['PMK', 'Principles of Marketing', 'principles-of-marketing', 'Principles', 'MK', 'core', '1', ...PBA, '', 'First-year event covering promotion, marketing management, research, merchandising and selling.'],

  // Individual Series
  ['ACT', 'Accounting Applications Series', 'accounting-applications-series', 'Individual Series', 'FIN', 'fin', '1', ...SERIES, '', 'Use financial data to plan: build and read reports, interpret statements, and turn numbers into decisions.'],
  ['AAM', 'Apparel and Accessories Marketing Series', 'apparel-and-accessories-marketing-series', 'Individual Series', 'MK', 'mk', '1', ...SERIES, '', 'Marketing and management problems for clothing and accessories retailers, wholesalers and brands.'],
  ['ASM', 'Automotive Services Marketing Series', 'automotive-services-marketing-series', 'Individual Series', 'MK', 'mk', '1', ...SERIES, '', 'Marketing for dealerships, service centers, auto parts stores and related businesses.'],
  ['BFS', 'Business Finance Series', 'business-finance-series', 'Individual Series', 'FIN', 'fin', '1', ...SERIES, '', 'Corporate-level financial planning: statements, management decisions and data-driven strategy.'],
  ['BSM', 'Business Services Marketing Series', 'business-services-marketing-series', 'Individual Series', 'MK', 'mk', '1', ...SERIES, '', 'Marketing services sold to businesses or consumers on a fee or contract basis.'],
  ['ENT', 'Entrepreneurship Series', 'entrepreneurship-series', 'Individual Series', 'ENT', 'ent', '1', ...SERIES, '', 'Spot opportunities, size markets, find capital and manage a young venture.'],
  ['FMS', 'Food Marketing Series', 'food-marketing-series', 'Individual Series', 'MK', 'mk', '1', ...SERIES, '', 'Marketing and management for grocers, food wholesalers and food manufacturers.'],
  ['HLM', 'Hotel and Lodging Management Series', 'hotel-and-lodging-management-series', 'Individual Series', 'HT', 'ht', '1', ...SERIES, '', 'Running and marketing hotels, lodging, conventions and food and beverage operations.'],
  ['HRM', 'Human Resources Management Series', 'human-resources-management-series', 'Individual Series', 'BMA', 'bma', '1', ...SERIES, '', 'Staffing, recruiting, selection, training, performance reviews, pay and safety.'],
  ['MCS', 'Marketing Communications Series', 'marketing-communications-series', 'Individual Series', 'MK', 'mk', '1', ...SERIES, '', 'Campaigns and messaging that inform, persuade or remind a target market.'],
  ['QSRM', 'Quick Serve Restaurant Management Series', 'quick-serve-restaurant-management-series', 'Individual Series', 'HT', 'ht', '1', ...SERIES, '', 'Marketing and operations problems in the quick-serve restaurant industry.'],
  ['RFSM', 'Restaurant and Food Service Management Series', 'restaurant-and-food-service-management-series', 'Individual Series', 'HT', 'ht', '1', ...SERIES, '', 'Full-service restaurants and food-service businesses: marketing plus management.'],
  ['RMS', 'Retail Merchandising Series', 'retail-merchandising-series', 'Individual Series', 'MK', 'mk', '1', ...SERIES, '', 'Retail marketing and management that applies to any store.'],
  ['SEM', 'Sports and Entertainment Marketing Series', 'sports-and-entertainment-marketing-series', 'Individual Series', 'MK', 'mk', '1', ...SERIES, '', 'Marketing for teams, events, venues, recreation and leisure businesses.'],

  // Team Decision Making
  ['BLTDM', 'Business Law and Ethics Team Decision Making', 'business-law-and-ethics-team-decision-making', 'Team Decision Making', 'BMA', 'bma', '2', ...TDM, '', 'U.S. business law (contracts, liability, employment, ownership) plus ethics questions that can be argued either way.'],
  ['BTDM', 'Buying and Merchandising Team Decision Making', 'buying-and-merchandising-team-decision-making', 'Team Decision Making', 'MK', 'mk', '2', ...TDM, '', 'Forecasting, planning, buying, displaying and selling product.'],
  ['ETDM', 'Entrepreneurship Team Decision Making', 'entrepreneurship-team-decision-making', 'Team Decision Making', 'ENT', 'ent', '2', ...TDM, '', 'Team case on recognizing opportunities, markets, capital and early management.'],
  ['FTDM', 'Financial Services Team Decision Making', 'financial-services-team-decision-making', 'Team Decision Making', 'FIN', 'fin', '2', ...TDM, '', 'Team case set in banks, credit unions and other financial institutions.'],
  ['HTDM', 'Hospitality Services Team Decision Making', 'hospitality-services-team-decision-making', 'Team Decision Making', 'HT', 'ht', '2', ...TDM, '', 'Team case for hotels, lodging, conventions and food and beverage services.'],
  ['MTDM', 'Marketing Management Team Decision Making', 'marketing-management-team-decision-making', 'Team Decision Making', 'MK', 'mk', '2', ...TDM, '', 'Team case on marketing and management in non-retail settings.'],
  ['STDM', 'Sports and Entertainment Marketing Team Decision Making', 'sports-and-entertainment-marketing-team-decision-making', 'Team Decision Making', 'MK', 'mk', '2', ...TDM, '', 'Team case for sports, entertainment, recreation and leisure businesses.'],
  ['TTDM', 'Travel and Tourism Team Decision Making', 'travel-and-tourism-team-decision-making', 'Team Decision Making', 'HT', 'ht', '2', ...TDM, '', 'Team case on transportation, travel services, tours and attractions.'],

  // Personal Financial Literacy
  ['PFL', 'Personal Financial Literacy', 'personal-financial-literacy', 'Personal Financial Literacy', 'PFL', 'pfl', '1', ...PBA, '', 'Apply personal finance knowledge (income, spending, saving, investing, credit, risk) to real decisions.'],

  // Professional Selling and Consulting
  ['FCE', 'Financial Consulting', 'financial-consulting', 'Professional Selling & Consulting', 'FIN', 'fin', '1', 'Consultation', '', '15 min', '', '2026-27 topic: advise a small-business owner in their late 50s on retiring and on whether to sell, hand off or close the business.'],
  ['HTPS', 'Hospitality and Tourism Professional Selling', 'hospitality-and-tourism-professional-selling', 'Professional Selling & Consulting', 'HT', 'ht', '1', 'Sales presentation', '', '15 min', '', '2026-27 topic: sell experience-based group travel packages to a travel agency that wants to attract younger travelers.'],
  ['PSE', 'Professional Selling', 'professional-selling', 'Professional Selling & Consulting', 'MK', 'mk', '1', 'Sales presentation', '', '15 min', '', '2026-27 topic: sell an AI customer-service plus retail-analytics platform to a regional retail chain owner.'],

  // Business Operations Research
  ['BOR', 'Business Services Operations Research', 'business-services-operations-research', 'Operations Research', 'BMA', '', '1-3', ...PLAN('Present research + strategic plan'), '20 pages', '2026-27 topic: customer loyalty and repeat engagement, researched with a real service business.'],
  ['BMOR', 'Buying and Merchandising Operations Research', 'buying-and-merchandising-operations-research', 'Operations Research', 'MK', '', '1-3', ...PLAN('Present research + strategic plan'), '20 pages', '2026-27 topic: customer loyalty and repeat engagement, researched with a real retailer.'],
  ['FOR', 'Finance Operations Research', 'finance-operations-research', 'Operations Research', 'FIN', '', '1-3', ...PLAN('Present research + strategic plan'), '20 pages', '2026-27 topic: customer loyalty and repeat engagement, researched with a bank, credit union or other finance firm.'],
  ['HTOR', 'Hospitality and Tourism Operations Research', 'hospitality-and-tourism-operations-research', 'Operations Research', 'HT', '', '1-3', ...PLAN('Present research + strategic plan'), '20 pages', '2026-27 topic: customer loyalty and repeat engagement, researched with a hospitality or tourism business.'],
  ['SEOR', 'Sports and Entertainment Marketing Operations Research', 'sports-and-entertainment-marketing-operations-research', 'Operations Research', 'MK', '', '1-3', ...PLAN('Present research + strategic plan'), '20 pages', '2026-27 topic: customer loyalty and repeat engagement, researched with a sports or entertainment business.'],

  // Project Management
  ['PMBS', 'Business Solutions Project', 'business-solutions-project', 'Project Management', 'BMA', '', '1-3', ...PLAN('Present project'), '20 pages', 'Partner with a local business, find a real operational problem and implement a fix.'],
  ['PMCD', 'Career Development Project', 'career-development-project', 'Project Management', 'BMA', '', '1-3', ...PLAN('Present project'), '20 pages', 'Run a project that builds career skills: career fairs, mock interviews, resume workshops.'],
  ['PMCA', 'Community Awareness Project', 'community-awareness-project', 'Project Management', 'BMA', '', '1-3', ...PLAN('Present project'), '20 pages', 'Raise awareness for a community issue (safe driving, mental health, vaping and similar).'],
  ['PMCG', 'Community Giving Project', 'community-giving-project', 'Project Management', 'BMA', '', '1-3', ...PLAN('Present project'), '20 pages', 'Raise money or collect donations for a cause or charity.'],
  ['PMFL', 'Financial Literacy Project', 'financial-literacy-project', 'Project Management', 'BMA', '', '1-3', ...PLAN('Present project'), '20 pages', 'Teach money skills to a real audience: seminars, tax help, student-loan workshops.'],
  ['PMSP', 'Sales Project', 'sales-project', 'Project Management', 'BMA', '', '1-3', ...PLAN('Present project'), '20 pages', 'Raise funds for the Monroe DECA chapter through a sales initiative.'],

  // Entrepreneurship prepared
  ['EBG', 'Business Growth Plan', 'business-growth-plan', 'Entrepreneurship', 'ENT', '', '1-3', ...PLAN('Present plan'), '20 pages', 'Analyze an existing business and build a plan to grow and expand it.'],
  ['EFB', 'Franchise Business Plan', 'franchise-business-plan', 'Entrepreneurship', 'ENT', '', '1-3', ...PLAN('Present plan'), '20 pages', 'Make the case to buy into an existing franchise as a franchisee.'],
  ['EIB', 'Independent Business Plan', 'independent-business-plan', 'Entrepreneurship', 'ENT', '', '1-3', ...PLAN('Present plan'), '20 pages', 'A full proposal to start a brand-new business of any type.'],
  ['EIP', 'Innovation Plan', 'innovation-plan', 'Entrepreneurship', 'ENT', '', '1-3', ...PLAN('Present plan'), '20 slides', 'Pitch deck for a new business, product or service built on a market opportunity.'],
  ['ESB', 'Start-Up Business Plan', 'start-up-business-plan', 'Entrepreneurship', 'ENT', '', '1-3', ...PLAN('Present plan'), '20 slides', 'Pitch deck proposing a business you would actually start.'],
  ['IBP', 'International Business Plan', 'international-business-plan', 'Entrepreneurship', 'ENT', '', '1-3', ...PLAN('Present plan'), '20 pages', 'A proposal to launch a new venture in another country.'],

  // Integrated Marketing Campaign
  ['IMCE', 'Integrated Marketing Campaign-Event', 'integrated-marketing-campaign-event', 'Integrated Marketing Campaign', 'MK', 'mk', '1-3', 'Present campaign', '', '15 min', '20 slides', 'A full campaign for an event: concerts, tournaments, festivals, charity events.'],
  ['IMCP', 'Integrated Marketing Campaign-Product', 'integrated-marketing-campaign-product', 'Integrated Marketing Campaign', 'MK', 'mk', '1-3', 'Present campaign', '', '15 min', '20 slides', 'A full campaign for a physical retail or e-commerce product.'],
  ['IMCS', 'Integrated Marketing Campaign-Service', 'integrated-marketing-campaign-service', 'Integrated Marketing Campaign', 'MK', 'mk', '1-3', 'Present campaign', '', '15 min', '20 slides', 'A full campaign for a service or intangible product.'],

  // Online
  ['SMG', 'Stock Market Game', 'stock-market-game', 'Online', 'FIN', '', '1-3', 'Present portfolio', '', '15 min', '20 slides', 'Build and manage a portfolio during the game, then present your results and reasoning.'],
  ['VBCAC', 'Virtual Business Challenge-Accounting', 'virtual-business-challenge-accounting', 'Online', 'FIN', '', '1-3', 'Online simulation', '', '', '', 'Find fraud and errors in the books and use managerial accounting to grow profit.'],
  ['VBCEN', 'Virtual Business Challenge-Entrepreneurship', 'virtual-business-challenge-entrepreneurship', 'Online', 'ENT', '', '1-3', 'Online simulation', '', '', '', 'Research a market, launch a venture and run it with financing, pricing and marketing decisions.'],
  ['VBCFA', 'Virtual Business Challenge-Fashion', 'virtual-business-challenge-fashion', 'Online', 'MK', '', '1-3', 'Online simulation', '', '', '', 'Run a fashion brand: trends, buying, pricing, markdowns and promotion.'],
  ['VBCHM', 'Virtual Business Challenge-Hotel Management', 'virtual-business-challenge-hotel-management', 'Online', 'HT', '', '1-3', 'Online simulation', '', '', '', 'Set room rates, bid on group sales and staff a hotel.'],
  ['VBCPF', 'Virtual Business Challenge-Personal Finance', 'virtual-business-challenge-personal-finance', 'Online', 'PFL', '', '1-3', 'Online simulation', '', '', '', 'Manage accounts, cards, bills, credit, taxes, insurance and investing.'],
  ['VBCRS', 'Virtual Business Challenge-Restaurant', 'virtual-business-challenge-restaurant', 'Online', 'HT', '', '1-3', 'Online simulation', '', '', '', 'Run a restaurant: research, menu pricing, advertising and purchasing.'],
  ['VBCRT', 'Virtual Business Challenge-Retail', 'virtual-business-challenge-retail', 'Online', 'MK', '', '1-3', 'Online simulation', '', '', '', 'Run a convenience store: pricing, purchasing and promotion.'],
  ['VBCSP', 'Virtual Business Challenge-Sports', 'virtual-business-challenge-sports', 'Online', 'MK', '', '1-3', 'Online simulation', '', '', '', 'Run a football franchise: ticket pricing, media planning and sponsorships.'],
];

export const EVENTS = RAW.map(([code, name, slug, cat, cluster, exam, people, judge, prep, time, limit, blurb]) => ({
  code, name, slug, cat, cluster, exam, people, judge, prep, time, limit, blurb,
  url: `https://www.deca.org/compete/${slug}`,
  isRoleplay: ['Principles', 'Individual Series', 'Team Decision Making', 'Personal Financial Literacy'].includes(cat),
  isWritten: ['Operations Research', 'Project Management', 'Entrepreneurship', 'Integrated Marketing Campaign', 'Professional Selling & Consulting'].includes(cat) || code === 'SMG',
}));

export const CATEGORIES = ['Principles', 'Individual Series', 'Team Decision Making', 'Personal Financial Literacy', 'Professional Selling & Consulting', 'Operations Research', 'Project Management', 'Entrepreneurship', 'Integrated Marketing Campaign', 'Online'];

export const byCode = (c) => EVENTS.find((e) => e.code === c);

// Official resource PDFs (deca.org CDN)
const CDN = 'https://cdn.prod.website-files.com/635c470cc81318fc3e9c1e0e/';
export const OFFICIAL = {
  piPdf: {
    core: CDN + '6a3c695a201aa3a8f634a1d7_2026-27-HS-DECA-BA%20Core.pdf',
    mk: CDN + '6a3c7392af68506b6dfcde04_2026-27-HS-DECA-Marketing.pdf',
    fin: CDN + '6a3c77411732c3dfeb201332_2026-27-HS-DECA-Finance.pdf',
    bma: CDN + '6a3c7aac8c76d0984efde4ab_2026-27-HS-DECA-BMA%20.pdf',
    ent: CDN + '6a3c7a1356944be56288df21_2026-27-HS-DECA-Entre.pdf',
    ht: CDN + '6a3c7776824720be717bb822_2026-27-HS-DECA%20Hospitality.pdf',
    pfl: CDN + '639a9fad2477fc3c1a9d9bbf_HS_Performance_Indicators_Personal_Finance.pdf',
  },
  sampleExam: {
    core: CDN + '69a1ed502b052b24e81259ae_BA%20Core-District%20Exam.pdf',
    mk: CDN + '69a1eeab6e1e15a9025b6321_Marketing-District%20Exam.pdf',
    fin: CDN + '69a1ee4294aedcb145dba6c1_Finance-District%20Exam.pdf',
    bma: CDN + '69a1edebf57b826a8b7b652a_BMA-District%20Exam.pdf',
    ent: CDN + '69a1ee11b265a7940d828561_Entre-District%20Exam.pdf',
    ht: CDN + '69a1ee5b3ca1c1f9ba6535bf_Hospitality-District%20Exam.pdf',
    pfl: CDN + '69a1ee31bd1b037f801c8b16_PFL-District%20Exam.pdf',
  },
  blueprint: CDN + '6a3c69fcf9672174167a66c9_HS_Blueprint.pdf',
  penalty: CDN + '6a3c6ee3d2b16972cb29b095_HS_PenaltyPointChecklist.pdf',
  guide: 'https://www.decadirect.org/articles/download-the-2026-2027-deca-guide',
  compete: 'https://www.deca.org/compete',
  districtAreas: 'http://www.deca.org/advisor-resources/competitive-events-district-instructional-areas',
};
