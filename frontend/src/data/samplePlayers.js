// Coordinates use the SVG viewBox (0–600 wide, 0–720 tall).
// Moved players include their earlier coordinates for the demo indicator.
export const samplePlayers = [
  { id: 'bowler', name: 'Pat Cummins', role: 'Bowler', team: 'Australia', type: 'fielder', x: 300, y: 252, label: 'top' },
  { id: 'wicketkeeper', name: 'Alex Carey', role: 'Wicketkeeper', team: 'Australia', type: 'fielder', x: 300, y: 493, label: 'bottom' },
  { id: 'slip', name: 'Steve Smith', role: 'Slip', team: 'Australia', type: 'fielder', x: 334, y: 475, label: 'right' },
  { id: 'gully', name: 'Marnus Labuschagne', role: 'Gully', team: 'Australia', type: 'fielder', x: 388, y: 445, label: 'right' },
  { id: 'point', name: 'Glenn Maxwell', role: 'Point', team: 'Australia', type: 'fielder', x: 443, y: 355, label: 'right', previous: { x: 465, y: 378 } },
  { id: 'cover', name: 'Travis Head', role: 'Cover', team: 'Australia', type: 'fielder', x: 412, y: 258, label: 'right' },
  { id: 'extra-cover', name: 'Cameron Green', role: 'Extra cover', team: 'Australia', type: 'fielder', x: 365, y: 202, label: 'right' },
  { id: 'mid-off', name: 'Mitchell Marsh', role: 'Mid-off', team: 'Australia', type: 'fielder', x: 244, y: 200, label: 'left' },
  { id: 'mid-on', name: 'Josh Hazlewood', role: 'Mid-on', team: 'Australia', type: 'fielder', x: 188, y: 264, label: 'left', previous: { x: 166, y: 284 } },
  { id: 'square-leg', name: 'Adam Zampa', role: 'Square leg', team: 'Australia', type: 'fielder', x: 153, y: 382, label: 'left' },
  { id: 'fine-leg', name: 'Sean Abbott', role: 'Fine leg', team: 'Australia', type: 'fielder', x: 225, y: 485, label: 'left' },
  { id: 'striker', name: 'Virat Kohli', role: 'Striker · 38*', team: 'India', type: 'batter', x: 300, y: 465, label: 'left' },
  { id: 'non-striker', name: 'Shubman Gill', role: 'Non-striker · 72*', team: 'India', type: 'batter', x: 300, y: 280, label: 'right' },
]
