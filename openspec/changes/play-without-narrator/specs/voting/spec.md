## ADDED Requirements

### Requirement: The Hunter without a narrator
In an automatic room, when the Hunter's revenge shot opens, the current phase's end time SHALL move to at least 30
seconds from that moment. If the phase runs out while the shot is still pending, the system SHALL skip the shot, as a
narrator would, and then end or advance the phase.

#### Scenario: Time to aim
- **WHEN** Sofi, the Hunter, is executed in an automatic room
- **THEN** every member sees a countdown of at least 30 seconds while Sofi takes aim

#### Scenario: The Hunter never shoots
- **WHEN** the Hunter's shot is still pending when the phase runs out in an automatic room
- **THEN** nobody else dies and the game moves on to the next phase
