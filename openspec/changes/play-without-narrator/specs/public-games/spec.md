## ADDED Requirements

### Requirement: Rooms without a narrator
The room summary from a code lookup and every public games list entry SHALL say whether the room has a narrator. The
join screen and the public games screen SHALL show "Hosted by Nico · no narrator" for an automatic room and "Narrated by
Nico" for a narrated one.

#### Scenario: Finding a room without a narrator
- **WHEN** Caro opens the public games screen and Nico hosts a public automatic room
- **THEN** its card reads "Hosted by Nico · no narrator"

#### Scenario: Looking up by code
- **WHEN** Caro enters the code of an automatic room on the join screen
- **THEN** the room card reads "Hosted by Nico · no narrator"
