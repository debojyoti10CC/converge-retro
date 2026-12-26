// All words, dates and links live here. Change something once and the whole site follows.

export const site = {
  name: 'CONVERGE 2026',
  host: 'IEEE Computer Society, IEM',
  dates: '6 to 8 March 2026',
  venue: 'IEM Gurukul Campus',
  address: 'Y-12, Block EP, Sector V, Salt Lake, Kolkata',
  addressLines: ['Y-12, Block EP, Sector V', 'Salt Lake Electronics Complex', 'Kolkata 700091'],
  metro: 'Salt Lake Sector V, Green Line',
  place: 'IEM Gurukul Building, EP Block, Sector V, Bidhannagar, Kolkata 700091', // where "Get directions" goes
  register: 'https://forms.gle/8kE4TaDXj2fy2dKy6',
  brochure: 'https://drive.google.com/file/d/1Lhwlxq--vIqKfXPpo8Yd_On-UApFldqi/view?usp=drivesdk',
  // the exact Google Maps listing: "IEM Gurukul Building", EP Block
  mapId: '9326514947839667285',
  email: 'ieeecsiem@gmail.com',
  phones: ['+91 96741 67092', '+91 98312 54802'],
  social: [
    ['Instagram', 'https://www.instagram.com/ieeecsiem_official'],
    ['LinkedIn', 'https://www.linkedin.com/company/ieee-computer-society-iem'],
    ['Facebook', 'https://www.facebook.com/share/1FZXy35wMx/'],
  ],
}

export const events = {
  idea: {
    name: 'Ideasprint',
    group: 'Technical event',
    day: '5 March',
    time: '12:00 PM',
    about: 'Bring in your innovative projects and business ideas.',
    steps: [
      ['5 March, 12:00 PM', 'Submissions open, online'],
      ['6 March, 8:30 PM', 'Submissions close'],
      ['7 March, 4:30 PM', 'Finals, on campus'],
    ],
  },
  code: {
    name: 'Codesprint',
    group: 'Technical event',
    day: '7 March',
    time: '8:00 PM',
    about: 'Bring in your coding and problem-solving skills.',
    steps: [
      ['8:00 PM', 'Opens, online'],
      ['10:00 PM', 'Closes'],
    ],
  },
  talk: {
    name: 'Tech Talk',
    group: 'Technical event',
    day: '8 March',
    time: '10:00 AM',
    about: 'Insightful technical discussions with an industry expert.',
    steps: [
      ['10:00 AM', 'Session starts'],
      ['11:30 AM', 'Session ends'],
    ],
  },
  games: {
    name: 'The Games Carnival',
    group: 'Fun event',
    day: '7 March',
    time: '11:00 AM to 2:00 PM',
    about: 'Technical and non-technical games. Play them, earn points.',
    steps: [['11:00 AM', 'Games begin']],
  },
  mind: {
    name: 'Mindscape Mayhem',
    group: 'Fun event',
    day: '8 March',
    time: '11:30 AM to 2:00 PM',
    about: 'Team challenges and competitive activities.',
    steps: [
      ['11:30 AM', 'Form a team of 3 or 4'],
      ['12:00 PM', 'Challenges'],
      ['2:00 PM', 'Champions declared'],
    ],
  },
  talent: {
    name: 'Converge Got Talent',
    group: 'Fun event',
    day: '8 March',
    time: '3:00 PM',
    about: 'Showcase your unique talent.',
    steps: [
      ['Before the day', 'Prelims, online'],
      ['8 March, 3:00 PM', 'Finals'],
    ],
  },
  creator: {
    name: 'Converge Creator',
    group: 'Fun event',
    day: '7 March',
    time: '9:00 PM',
    about: 'Make reels that relive the experience.',
    steps: [
      ['7 March, 9:00 PM', 'Submissions open'],
      ['8 March, 12:00 AM', 'Submissions close'],
      ['8 March, 4:30 PM', 'Winner announced'],
    ],
  },
  agentic: {
    name: 'Hands on Agentic AI',
    tail: 'Reason, plan, act',
    group: 'Workshop',
    day: '7 March',
    time: '3:00 PM to 4:30 PM',
    about: 'Hands-on learning with expert instructors.',
    steps: [
      ['3:00 PM', 'Workshop begins'],
      ['4:30 PM', 'Workshop ends'],
    ],
  },
  core: {
    name: 'Core and Cortex',
    tail: 'Backend and AI integration',
    group: 'Workshop',
    day: '7 March',
    time: '3:00 PM to 4:30 PM',
    about: 'Hands-on learning with expert instructors.',
    steps: [
      ['3:00 PM', 'Workshop begins'],
      ['4:30 PM', 'Workshop ends'],
    ],
  },
}

// [24-hour time for the clock, printed time, what, where]
export const schedule = {
  Friday: {
    date: '6 March',
    items: [
      ['18:30', '6:30 PM', 'Inauguration and panel discussion', 'Online'],
      ['20:30', '8:30 PM', 'Ideasprint submissions close', 'Online'],
    ],
  },
  Saturday: {
    date: '7 March',
    items: [
      ['09:00', '9:00 AM', 'Onboarding', 'Campus'],
      ['10:00', '10:00 AM', 'The day’s flow and Games Carnival rules', 'Campus'],
      ['11:00', '11:00 AM', 'The Games Carnival', 'Campus'],
      ['14:00', '2:00 PM', 'Lunch', 'Campus'],
      ['15:00', '3:00 PM', 'Workshops: Agentic AI, Core and Cortex', 'Campus'],
      ['16:30', '4:30 PM', 'Ideasprint finals', 'Campus'],
      ['20:00', '8:00 PM', 'Codesprint', 'Online'],
      ['21:00', '9:00 PM', 'Converge Creator submissions open', 'Online'],
    ],
  },
  Sunday: {
    date: '8 March',
    items: [
      ['00:00', '12:00 AM', 'Converge Creator submissions close', 'Online'],
      ['10:00', '10:00 AM', 'Tech Talk', 'Campus'],
      ['11:30', '11:30 AM', 'Mindscape Mayhem', 'Campus'],
      ['14:00', '2:00 PM', 'Lunch', 'Campus'],
      ['15:00', '3:00 PM', 'Converge Got Talent finals', 'Campus'],
      ['16:30', '4:30 PM', 'Valedictory session', 'Campus'],
      ['17:00', '5:00 PM', 'Game of Bids: The Grand Auction', 'Campus'],
    ],
  },
}

export const crew = [
  ['Samya Dutta', 'Chairperson', 'samya'],
  ['Subhraneel Das', 'Vice-Chairperson', 'subhraneel'],
  ['Srijit Chakraborty', 'Treasurer', 'srijit'],
  ['Shinjan Bhatta', 'Secretary', 'shinjan'],
  ['Souhardya Ray', 'Joint Secretary', 'souhardya'],
  ['Souherdya Sarkar', 'Webmaster', 'souherdya'],
  ['Archishman Das', 'Spokesperson', 'archishman'],
  ['Swarnalee Ray', 'Graphics Lead', 'swarnalee'],
  ['Ananya Mukherjee', 'Media Lead', 'ananya'],
  ['Amreta Dey', 'Content Lead', 'amreta'],
  ['Ishika Dutta', 'PR Lead', 'ishika'],
]

export const photos = [15, 6, 19, 10, 14, 18, 7, 20, 9, 16, 5, 17]
