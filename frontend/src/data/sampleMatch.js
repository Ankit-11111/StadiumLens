export const sampleMatch = {
  teams: [
    { code: 'IND', name: 'India', score: '186/4', overs: '32.4', badge: 'IN', color: 'saffron' },
    { code: 'AUS', name: 'Australia', score: '284/7', overs: '50.0', badge: 'AU', color: 'gold' },
  ],
  battingTeam: 'India',
  innings: '2nd innings · Target 285',
  runRate: '5.69',
  requiredRunRate: '7.00',
  status: 'India need 99 runs from 104 balls',
}

export const sampleEvents = [
  { over: '32.4', kind: 'run', title: 'Two runs to Kohli', detail: 'Worked softly into the leg side', tag: '+2' },
  { over: '32.1', kind: 'boundary', title: 'FOUR · Gill finds the gap', detail: 'A crisp cover drive beats the sweeper', tag: '4' },
  { over: '31.5', kind: 'field', title: 'Deep point moves squarer', detail: 'Australia protect the off-side boundary', tag: 'FIELD' },
  { over: '31.2', kind: 'wicket', title: 'WICKET · Rahul c Carey b Starc', detail: 'A sharp catch behind the stumps', tag: 'OUT' },
  { over: '30.6', kind: 'run', title: 'Single to end the over', detail: 'India keep the strike rotating', tag: '+1' },
  { over: '30.1', kind: 'change', title: 'Cummins returns to the attack', detail: 'Right-arm pace from the pavilion end', tag: 'BOWL' },
]

export const suggestedQuestions = [
  'Why is this fielder positioned near the boundary?',
  'What happened in the last two overs?',
  'Why did the captain change the field?',
]
