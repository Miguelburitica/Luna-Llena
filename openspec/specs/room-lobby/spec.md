# room-lobby Specification

## Purpose
The room lobby is where a game is assembled: the narrator opens a room and configures it, friends join through a code
or invite link, choose a look and get ready, and the narrator starts the game once everything is in place.

## Requirements

### Requirement: Narrator creates a room
The system SHALL let anyone create a room by giving a room name, their own display name and, optionally, a visibility
(see `public-games`). The creator becomes the room's narrator. The system SHALL assign the room a unique code of 6
characters drawn from uppercase letters and digits, excluding the ambiguous characters 0, O, 1 and I. The creator SHALL
receive a secret session token that identifies their seat. The web app's setup screen SHALL ask "Who can find this
room?" with the choices Private (default, "Only people with the code") and Public ("Listed in Find a game").

#### Scenario: Room created with defaults
- **WHEN** Nico creates a room named "Los Primos · Viernes" without custom settings
- **THEN** the room exists with a 6-character code, Nico is its only member and is marked as narrator
- **AND** the room is private
- **AND** the settings are the defaults: theme classic, night 60s, day 180s, vote 60s, ghost powers on, last words on, reveal role on death on, anonymous votes off, and the default deck of 2 Werewolf, Seer, Doctor, Witch, Hunter, Fool and Drunk

#### Scenario: Room name is required
- **WHEN** a room is created with a blank room name
- **THEN** the system rejects it with error `room-name-invalid`

#### Scenario: Choosing public in setup
- **WHEN** Nico picks Public on the setup screen and creates the room
- **THEN** the room is public and the narrator lobby shows a "Public" badge next to the code

### Requirement: Room settings
A room's settings SHALL consist of a theme, three phase timers, four house rules, a role deck and a bot language.
- **Theme:** SHALL be `classic`. Other themes are announced but locked.
- **Timers:** SHALL only take these values in seconds, where 0 means the narrator advances manually:
  - night 0, 45, 60 or 90;
  - day 0, 120, 180 or 300;
  - vote 0, 30, 60 or 90.
- **House rules:** ghost powers, last words, reveal role on death and anonymous votes, each on or off.
- **Deck:** SHALL map known role ids to whole counts within each role's copies-per-deck limit from the role catalog,
  with a total of at most 15 cards.
- **Bot language:** SHALL be `es` or `en`, with `es` by default.

Only the narrator SHALL change settings, and only while the room is in the lobby.

#### Scenario: Narrator updates timers
- **WHEN** the narrator sets the day timer to 300 seconds
- **THEN** every member sees the new day timer

#### Scenario: Timer value outside the allowed set
- **WHEN** the narrator sets the vote timer to 45 seconds
- **THEN** the system rejects it with error `settings-invalid` and the settings are unchanged

#### Scenario: Locked theme
- **WHEN** the narrator selects the `colombia` theme
- **THEN** the system rejects it with error `settings-invalid`

#### Scenario: Player tries to change settings
- **WHEN** a player who is not the narrator updates the settings
- **THEN** the system rejects it with error `not-narrator`

#### Scenario: Role over its limit
- **WHEN** the narrator sets the deck to 5 Werewolves
- **THEN** the system rejects it with error `settings-invalid`

#### Scenario: Bots speak English
- **WHEN** the narrator sets the bot language to `en`
- **THEN** every member sees the bot language `en`

#### Scenario: Unknown bot language
- **WHEN** the narrator sets the bot language to `fr`
- **THEN** the system rejects it with error `settings-invalid`

### Requirement: Room lookup by code
The system SHALL let anyone look up a room by code, ignoring letter case and surrounding spaces, and return its public
summary: room name, narrator name, theme, number of players, capacity, the avatars already in use and whether it is
still accepting players.

#### Scenario: Room found
- **WHEN** someone looks up `luna42` and room `LUNA42` exists with 5 players
- **THEN** they receive the room name, the narrator name, theme classic, 5 players of 15 and the avatars in use

#### Scenario: Room not found
- **WHEN** someone looks up a code that does not exist
- **THEN** the system answers with error `room-not-found`

### Requirement: Player joins a room
The system SHALL let a person join a room in the lobby with a display name. Names SHALL be 1 to 20 characters after
trimming and unique within the room ignoring letter case, the narrator included. A room SHALL hold at most 15 players
plus the narrator. Joining SHALL return a secret session token for the new seat.

#### Scenario: Successful join
- **WHEN** Caro joins room `LUNA42` in the lobby
- **THEN** Caro becomes a player who is not ready and has no avatar, and every member sees Caro in the list

#### Scenario: Name already taken
- **WHEN** someone joins with the name "ana" while "Ana" is in the room
- **THEN** the system rejects it with error `name-taken` and offers up to 3 free alternative names derived from the requested one

#### Scenario: Invalid name
- **WHEN** someone joins with a blank name or one longer than 20 characters
- **THEN** the system rejects it with error `name-invalid`

#### Scenario: Room full
- **WHEN** someone joins a room that already has 15 players
- **THEN** the system rejects it with error `room-full`

#### Scenario: Game already started
- **WHEN** someone joins a room whose game has started
- **THEN** the system rejects it with error `game-already-started`

### Requirement: Session resume
The system SHALL let a member reclaim their seat with the room code and their session token, for example after
reloading the page or losing the connection. The member keeps their name, avatar and readiness. An unknown token SHALL
be rejected with error `session-invalid`.

#### Scenario: Reload during the lobby
- **WHEN** Caro reloads the page and resumes with their token
- **THEN** Caro is back in the same seat, marked connected, with the same avatar and readiness unchanged

#### Scenario: Token from a kicked seat
- **WHEN** a kicked player tries to resume with their old token
- **THEN** the system rejects it with error `session-invalid`

### Requirement: Avatars
The room SHALL offer the avatars ana, caro, juan, luis, marta, nico, pipe, sofi, tato and vale. Any member, the
narrator included, MAY pick one avatar or none, and MAY change it while in the lobby. No two members SHALL hold the
same avatar.

#### Scenario: Pick a free avatar
- **WHEN** Caro picks the avatar `caro`
- **THEN** every member sees Caro with that avatar and it shows as taken for everyone else

#### Scenario: Avatar already taken
- **WHEN** Caro picks an avatar held by Ana
- **THEN** the system rejects it with error `avatar-taken`

### Requirement: Readiness
Players SHALL be able to mark themselves ready or not ready while in the lobby. The narrator SHALL have no readiness.
Bots SHALL always be ready.

#### Scenario: Player gets ready
- **WHEN** Caro marks themselves ready
- **THEN** every member sees Caro as ready

#### Scenario: Bots are ready
- **WHEN** the narrator adds a bot
- **THEN** every member sees the bot as ready

### Requirement: Presence
The system SHALL mark a member as disconnected when their connection drops and as connected when they resume. A
disconnected member SHALL keep their seat. Bots SHALL always be connected.

#### Scenario: Connection drops
- **WHEN** Tato's connection drops
- **THEN** every member sees Tato as reconnecting and Tato keeps the seat

#### Scenario: Bots never drop
- **WHEN** the game starts with bots
- **THEN** every bot shows as connected

### Requirement: Leaving and kicking
A player SHALL be able to leave the room while it is in the lobby, which frees their seat, name and avatar. Once the
game started, leaving SHALL be rejected with error `game-already-started` and the seat stays (a player who closes the app
is shown as reconnecting). The narrator SHALL be able to kick any human player at any time:
- **In the lobby,** the kicked player is removed.
- **During a game,** a bot takes over the seat instead:
  - it keeps the same seat, role, life and the match history the seat could see;
  - it gets a free name from the room's bot cast and the narrator's chosen bot language;
  - it plays on like any bot, and does not count against the bot limit;
  - every member is told "Tato was kicked. Aureliano (bot) takes the seat."

In both cases the kicked player is told they were kicked and their token stops working. In a private room they MAY join
again as a new player. In a public room the device they joined from SHALL be barred from joining that room again, with
error `kicked`, and the kick gives them a strike (see `moderation`). Kicking a bot mid-game SHALL be rejected with
`not-a-player`; the narrator mutes it instead. If the narrator leaves, the room SHALL close and every member SHALL be
told.

#### Scenario: Player leaves
- **WHEN** Caro leaves the room
- **THEN** Caro disappears from the list and the name "Caro" is free again

#### Scenario: Narrator kicks a player
- **WHEN** the narrator kicks Tato
- **THEN** Tato is removed from the list for everyone and Tato is told they were kicked

#### Scenario: Kicked from a private room
- **WHEN** the narrator of a private room kicks Tato and Tato joins again with the code
- **THEN** Tato joins as a new player

#### Scenario: Kicked from a public room
- **WHEN** the narrator of a public room kicks Tato and Tato tries to join it again from the same device
- **THEN** the system rejects it with error `kicked`

#### Scenario: Kicked mid-game
- **WHEN** the narrator kicks Tato, a living Werewolf, during the day
- **THEN** Tato is told they were kicked, Tato's seat becomes a bot with a cast name that is still a living Werewolf in
  the same pack, and every member is told the bot took the seat

#### Scenario: The new bot plays on
- **WHEN** a bot took over Tato's seat and night falls
- **THEN** the bot acts at night like any bot with that role

#### Scenario: Kicking a bot mid-game
- **WHEN** the narrator kicks a bot during a game
- **THEN** the system rejects it with error `not-a-player`

#### Scenario: Narrator leaves
- **WHEN** the narrator leaves
- **THEN** every remaining member is told the room closed and the code no longer finds a room

#### Scenario: Leaving mid-game
- **WHEN** Caro tries to leave during a game
- **THEN** the system rejects it with error `game-already-started` and Caro keeps the seat

### Requirement: Start conditions
The narrator SHALL be able to start the game only when all of these hold: at least 6 players (the narrator does not
count), the deck holds exactly one card per player, the deck holds at least one Werewolf, and every player is ready and
connected. Every member SHALL see whether the room can start and, when it cannot, which conditions are unmet and which
players are not ready.

#### Scenario: Ready to start
- **WHEN** the room has 7 players who are all ready and connected and the deck holds 7 cards with at least one Werewolf
- **THEN** the room shows it can start

#### Scenario: Deck does not match the players
- **WHEN** the room has 7 players and the deck holds 8 cards
- **THEN** the room shows the unmet condition `deck-mismatch`

#### Scenario: Not everyone is ready
- **WHEN** Marta is not ready and Tato is disconnected
- **THEN** the room shows the unmet condition `players-not-ready` naming Marta and Tato

#### Scenario: Too few players
- **WHEN** the room has 5 players
- **THEN** the room shows the unmet condition `not-enough-players`

#### Scenario: A deck without wolves
- **WHEN** the deck holds 7 Villagers for 7 players
- **THEN** the room shows the unmet condition `no-wolves`

### Requirement: Game start
When the narrator starts a room whose start conditions hold, the room SHALL move to the in-game status, stop accepting
new players, open the match (see `role-assignment` and `game-phases`), and every member SHALL be told the game started.
Starting with unmet conditions SHALL be rejected with error `start-conditions-unmet`; a player trying to start SHALL get
`not-narrator`. The web app SHALL take every member from the lobby to the game screen once the game started.

#### Scenario: Narrator starts the game
- **WHEN** the narrator starts a room that can start
- **THEN** the room status is in-game for every member and the match begins at Night 1

#### Scenario: Start with unmet conditions
- **WHEN** the narrator starts a room with a deck mismatch
- **THEN** the system rejects it with error `start-conditions-unmet` and the room stays in the lobby

#### Scenario: Lobby screens follow the start
- **WHEN** the game starts while Caro is on the lobby screen
- **THEN** Caro's app opens the game screen with the role card

### Requirement: Live lobby view
Every member SHALL receive the full lobby state whenever it changes:
- code, room name, status and settings;
- the members, each with name, avatar, narrator or player, bot or human, ready and connected;
- the start readiness.

Session tokens SHALL never be shared with other members.

#### Scenario: Another player joins
- **WHEN** Pipe joins while Caro is in the lobby
- **THEN** Caro's lobby shows Pipe without reloading

#### Scenario: A bot is labeled
- **WHEN** the narrator adds a bot
- **THEN** every member sees that member marked as a bot

### Requirement: Invite link and remembered seat
The web app SHALL offer an invite link of the form `/join/<CODE>` that opens the join screen with the code filled in.
The app SHALL remember the member's seat per browser tab, so a reload returns each tab to its own seat, and SHALL
also keep the last seat used on the device so a reopened tab can find its way back. Only the narrator SHALL reach the
settings screen of a room. The app SHALL offer Spanish and English and remember the chosen language.

#### Scenario: Opening an invite link
- **WHEN** Caro opens `/join/LUNA42`
- **THEN** the join screen shows the code LUNA42 and the room it found

#### Scenario: Reloading the lobby
- **WHEN** Caro reloads the lobby page
- **THEN** the app resumes the seat and shows the lobby again

#### Scenario: Two seats on one device
- **WHEN** the narrator and a player use two tabs of the same browser and the narrator's tab reloads
- **THEN** the narrator's tab resumes the narrator seat, not the player's

#### Scenario: Player opens the settings screen
- **WHEN** a player opens the settings address of their room
- **THEN** the app sends them back to the lobby

### Requirement: Return to your seat
When the device still holds a member's seat, the web app SHALL offer to return to it. The home page SHALL show a
"Return to your seat" action with the room code. The join page SHALL show "Return to my seat" in place of the name form
and the room's closed notice when the entered code matches the saved seat. Choosing it SHALL resume the seat and take
the member to the lobby, or to the game when one is running. If the seat no longer exists, the app SHALL say "Your
seat is gone. Join again with the code.", forget the saved seat and show the normal join form. A member who leaves the
room on purpose SHALL no longer be offered the seat.

#### Scenario: Back out mid-game
- **WHEN** Caro is seated in a running game, presses back on their phone and lands on the join page for that room
- **THEN** Caro sees "Return to my seat" instead of "This village is mid-game", and choosing it puts Caro back in the
  game in the same seat

#### Scenario: Home page remembers the seat
- **WHEN** Caro opens the home page while the device holds Caro's seat in room ABCD
- **THEN** the home page shows "Return to your seat" for room ABCD, and choosing it takes Caro back to that room

#### Scenario: Seat is gone
- **WHEN** Caro chooses to return to a seat that the room no longer has
- **THEN** Caro is told the seat is gone, the return offer disappears and the join form is shown

#### Scenario: Another room
- **WHEN** Caro holds a seat in room ABCD and enters code WXYZ on the join page
- **THEN** the join page shows the normal join form for WXYZ

#### Scenario: Left on purpose
- **WHEN** Caro leaves the lobby with the leave button and opens the home page
- **THEN** no return offer is shown

### Requirement: Clean names
Before checking length and uniqueness, the system SHALL clean display names and room names: apply Unicode
compatibility normalization, remove control characters, zero-width characters and text-direction overrides, and
collapse runs of whitespace into one space. A name that is empty after cleaning SHALL be rejected as before. The room
name of a public room SHALL NOT contain a link (`http://`, `https://` or `www.`), and SHALL be rejected with
`room-name-invalid` when it does.

#### Scenario: Invisible characters
- **WHEN** someone joins with the name "Ca​ro" (with a zero-width space)
- **THEN** the member is named "Caro" and the name counts as taken if a "Caro" is already seated

#### Scenario: Only invisible characters
- **WHEN** someone joins with a name made only of zero-width spaces
- **THEN** the system rejects it with error `name-invalid`

#### Scenario: Link in a public room name
- **WHEN** a public room is created with the name "Free coins at www.spam.example"
- **THEN** the system rejects it with error `room-name-invalid`

#### Scenario: Link in a private room name
- **WHEN** a private room is created with the name "Notas en www.example.com"
- **THEN** the room is created

### Requirement: Muting players
The narrator SHALL be able to mute and unmute any player, human or bot, in the lobby or during the game. Every member
SHALL see who is muted. A muted player cannot write in any chat channel (see `chat`). Muting the narrator or an unknown
member SHALL be rejected with `member-not-found`; a player trying to mute SHALL get `not-narrator`. The narrator
dashboard SHALL show a mute toggle on each player row, and a muted player SHALL show a muted icon.

#### Scenario: Narrator mutes a player
- **WHEN** the narrator mutes Tato during the day
- **THEN** every member sees Tato as muted and Tato's next message is rejected

#### Scenario: Unmute
- **WHEN** the narrator unmutes Tato
- **THEN** Tato can write again

#### Scenario: Player tries to mute
- **WHEN** Caro, a player, tries to mute Tato
- **THEN** the system rejects it with error `not-narrator`

### Requirement: Room cleanup
The system SHALL close abandoned rooms on its own, checking at least once a minute:
- a room whose narrator has been disconnected for 10 minutes;
- a room in the lobby that has had no change for 60 minutes;
- a room, in the lobby or in a game, where no human member has been connected for 5 minutes.

Closing works like the narrator leaving: every member still connected is told the room closed, the code stops finding
it, its match and chat are discarded, and it leaves the public list. A closed public room no longer counts toward its
creator's public room cap.

#### Scenario: Narrator never comes back
- **WHEN** the narrator's connection drops and 10 minutes pass without them resuming
- **THEN** the room closes and its members are told

#### Scenario: Narrator back in time
- **WHEN** the narrator's connection drops and they resume after 4 minutes
- **THEN** the room stays open

#### Scenario: Idle lobby
- **WHEN** a lobby has no joins, readiness, settings or other changes for 60 minutes
- **THEN** the room closes

#### Scenario: Only bots left
- **WHEN** every human, the narrator included, has been disconnected for 5 minutes in a game with bots
- **THEN** the room closes and the bots stop

#### Scenario: Cleanup frees the cap
- **WHEN** one of Nico's 2 public rooms is closed by cleanup
- **THEN** Nico can create another public room

### Requirement: Who narrates
A room's settings SHALL include a narration mode: `narrator` (default) or `automatic`. The web app's setup screen SHALL
ask "Who narrates?" with "I narrate" (`narrator`) and "Nobody, I play too" (`automatic`), and the host SHALL be able to
change it while the room is in the lobby. An unknown mode SHALL be rejected with `settings-invalid`. In an automatic
room every timer SHALL be above 0; settings that leave a timer at 0 SHALL be rejected with `settings-invalid`. When the
host picks "Nobody, I play too" in the web app, timers that are off SHALL switch to their default values, and the timer
choices SHALL hide the off value.

#### Scenario: Default narration
- **WHEN** Nico creates a room without choosing who narrates
- **THEN** the room's narration is `narrator` and Nico is its narrator

#### Scenario: Nobody narrates
- **WHEN** Nico picks "Nobody, I play too" on the setup screen and creates the room
- **THEN** the room's narration is `automatic`

#### Scenario: Manual timer without a narrator
- **WHEN** the host of an automatic room sets the day timer to 0
- **THEN** the system rejects it with error `settings-invalid`

#### Scenario: Switching turns the timers on
- **WHEN** the day timer is off and Nico picks "Nobody, I play too" in the settings
- **THEN** the day timer becomes 180 seconds and the off choice is no longer offered

#### Scenario: Unknown narration
- **WHEN** the host sets the narration to `robot`
- **THEN** the system rejects it with error `settings-invalid`

### Requirement: The host plays
The member who creates a room SHALL be its host. In a narrated room the host is the narrator, as before. In an
automatic room the host SHALL also be a player:
- the host counts toward the players, the deck match and the minimum of 6 players, and toward the room's capacity;
- the host is always ready and has no ready toggle;
- the host receives a role when the game starts and sees only what that seat may see;
- the host keeps the host's room powers: settings, bots, kicking, muting, the voice call link, starting, playing again
  and closing the room by leaving.

Every member SHALL see who the host is. The lobby SHALL label the host "Host · plays too" in an automatic room and
"Narrator" in a narrated room.

#### Scenario: Host counts as a player
- **WHEN** Nico hosts an automatic room with 5 other ready players and a deck of 6 cards with a Werewolf
- **THEN** the room can start

#### Scenario: Host gets a role
- **WHEN** the host starts an automatic room
- **THEN** the host receives a role card like every other player and is not shown the narrator dashboard

#### Scenario: Host label
- **WHEN** Caro looks at the lobby of an automatic room hosted by Nico
- **THEN** Caro sees Nico in the village labelled "Host · plays too"

#### Scenario: Host plays again
- **WHEN** an automatic game is over
- **THEN** the host sees Play again and the other players see only Leave
