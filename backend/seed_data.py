"""The original frontend sample, kept here as the backend's first-run seed."""

SAMPLE_MATCH = {
    "team1": "India",
    "team2": "Australia",
    "team1_score": "186/4",
    "team2_score": "284/7",
    "overs": "32.4",
    "run_rate": 5.69,
    "required_run_rate": 7.00,
    "batting_team": "India",
    "innings_status": "2nd innings · Target 285 · India need 99 runs from 104 balls",
}

SAMPLE_PLAYERS = [
    {"id": "bowler", "name": "Pat Cummins", "role": "Bowler", "team": "Australia", "x": 300, "y": 252},
    {"id": "wicketkeeper", "name": "Alex Carey", "role": "Wicketkeeper", "team": "Australia", "x": 300, "y": 493},
    {"id": "slip", "name": "Steve Smith", "role": "Slip", "team": "Australia", "x": 334, "y": 475},
    {"id": "gully", "name": "Marnus Labuschagne", "role": "Gully", "team": "Australia", "x": 388, "y": 445},
    {"id": "point", "name": "Glenn Maxwell", "role": "Point", "team": "Australia", "x": 443, "y": 355, "previous_x": 465, "previous_y": 378, "has_moved": True},
    {"id": "cover", "name": "Travis Head", "role": "Cover", "team": "Australia", "x": 412, "y": 258},
    {"id": "extra-cover", "name": "Cameron Green", "role": "Extra cover", "team": "Australia", "x": 365, "y": 202},
    {"id": "mid-off", "name": "Mitchell Marsh", "role": "Mid-off", "team": "Australia", "x": 244, "y": 200},
    {"id": "mid-on", "name": "Josh Hazlewood", "role": "Mid-on", "team": "Australia", "x": 188, "y": 264, "previous_x": 166, "previous_y": 284, "has_moved": True},
    {"id": "square-leg", "name": "Adam Zampa", "role": "Square leg", "team": "Australia", "x": 153, "y": 382},
    {"id": "fine-leg", "name": "Sean Abbott", "role": "Fine leg", "team": "Australia", "x": 225, "y": 485},
    {"id": "striker", "name": "Virat Kohli", "role": "Striker · 38*", "team": "India", "x": 300, "y": 465},
    {"id": "non-striker", "name": "Shubman Gill", "role": "Non-striker · 72*", "team": "India", "x": 300, "y": 280},
]

# Store events from oldest to newest; GET /events returns chronological order.
SAMPLE_EVENTS = [
    {"event_type": "change", "title": "Cummins returns to the attack", "description": "Right-arm pace from the pavilion end", "over": "30.1"},
    {"event_type": "run", "title": "Single to end the over", "description": "India keep the strike rotating", "over": "30.6"},
    {"event_type": "wicket", "title": "WICKET · Rahul c Carey b Starc", "description": "A sharp catch behind the stumps", "over": "31.2"},
    {"event_type": "field", "title": "Deep point moves squarer", "description": "Australia protect the off-side boundary", "over": "31.5"},
    {"event_type": "boundary", "title": "FOUR · Gill finds the gap", "description": "A crisp cover drive beats the sweeper", "over": "32.1"},
    {"event_type": "run", "title": "Two runs to Kohli", "description": "Worked softly into the leg side", "over": "32.4"},
]
