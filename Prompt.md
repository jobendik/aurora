
Act as a senior narrative game designer, visual novel developer, and polished HTML5/browser game prototyper.

Create a complete playable prototype for a story-driven visual novel inspired by the structure and atmosphere of Coffee Talk, but with original fantasy/anime-inspired characters and a magical, emotional tone.

The game should NOT copy Coffee Talk, Genshin Impact, or any existing IP. It should be original. Use Coffee Talk mainly as inspiration for the calm conversational structure, fixed-location setup, character-focused storytelling, cozy nighttime mood, and dialogue-driven progression.

Core concept:
The player runs a small magical nighttime place where unusual characters come to talk, seek advice, reveal secrets, and make important life decisions. Instead of making coffee, the player helps visitors through conversation, emotional choices, and a simple magical interaction mechanic.

Possible setting:
A quiet magical archive, moonlit tea house, letter-writing shop, dream station, potion desk, memory repair room, or night library. Choose one strong setting and commit to it.

The game should feel:

* Calm
* Beautiful
* Emotional
* Slightly mysterious
* Character-driven
* Cozy but with melancholy underneath
* Suitable for a young creator interested in visual novels, anime-style characters, fantasy, choices, and multiple endings

Target platform:

* Browser / HTML5
* Works on desktop and mobile
* Playable with mouse/touch
* No external build tools required unless absolutely necessary
* Prefer a single self-contained HTML file if possible
* Use placeholder/generated art with CSS/canvas/SVG if needed, but make it look polished and intentional

Core gameplay:
The player reads dialogue, chooses responses, and gradually affects each character’s trust, mood, and story path.

The game should include:

1. A title screen
2. A polished visual novel interface
3. Character portraits or stylized placeholder character art
4. Background scene art or atmospheric generated background
5. Dialogue box
6. Speaker names
7. Multiple dialogue choices
8. Relationship/trust variables
9. At least 3 named characters
10. At least one central mystery
11. At least 3 different endings
12. Save/load or at minimum persistent progress using localStorage
13. A small replayable prototype structure with a beginning, middle, and ending
14. Mobile-friendly UI

Narrative structure:
Create a short prototype that can be completed in 10–20 minutes.

The prototype should have 3 nights.

Each night:

* A character visits
* The player talks with them
* The player makes meaningful choices
* The player learns new information
* The player’s choices update hidden variables
* The story moves closer to one of several endings

The story should not be too large, but it should feel like the beginning of a real game.

Suggested story premise:
The player is the keeper of a moonlit archive where people bring lost memories, secrets, or regrets. Every night, visitors arrive seeking help. One of them is connected to a forgotten tragedy, and the player’s choices determine whether the truth is healed, buried, or twisted.

Characters:
Create at least 3 strong characters with distinct personalities, visual styles, and emotional conflicts.

Example character types:

* A proud noble girl hiding fear behind elegance
* A cheerful wanderer with a cursed past
* A quiet magical student who remembers something impossible
* A mysterious recurring visitor who may not be alive
* A guardian figure who warns the player not to interfere too much

Each character should have:

* Name
* Visual description
* Personality
* Secret
* Relationship/trust score
* Dialogue style
* At least one meaningful choice tied to them

Gameplay systems:
Implement a simple but clear story-state system.

Track variables such as:

* trustCharacterA
* trustCharacterB
* truthDiscovered
* kindnessScore
* suspicionScore
* memoryFragments
* endingFlags

Choices should not be cosmetic only. They should alter:

* dialogue lines
* character reactions
* available choices
* ending outcome

Simple magical interaction mechanic:
Add one lightweight mechanic that replaces Coffee Talk’s drink-making.

It should be simple enough for a prototype.

Examples:

* Choose one of three “memory sigils” before giving advice: Comfort, Truth, or Courage
* Arrange three symbolic cards to interpret a character’s problem
* Select a moon phase that changes how a memory is revealed
* Choose a letter tone: Gentle, Honest, Protective, or Distant
* Pick one magical ingredient that affects the emotional outcome

The mechanic should:

* Be easy to understand
* Take only a few seconds
* Affect dialogue and endings
* Feel emotional and thematic rather than like a puzzle

Visual direction:
Use an anime-inspired fantasy visual style, but keep it original.

The prototype should include:

* Beautiful nighttime color palette
* Soft glow
* Moonlight
* Magical particles
* Elegant UI frame
* Character portrait area
* Expressive character names and mood changes
* Smooth transitions
* Subtle animation or idle effects
* Polished buttons and hover/touch feedback

Do not make it look like a plain webpage. It should feel like a real visual novel prototype.

UI/UX:
The interface should include:

* Dialogue box at bottom
* Character nameplate
* Choice buttons
* Continue button
* Night indicator
* Small relationship/status indicator if appropriate
* Menu button
* Restart button
* Optional text speed setting
* Optional backlog/log of recent dialogue

Mobile requirements:

* Large readable text
* Large touch buttons
* No tiny UI
* Works in portrait and landscape
* Prevent accidental zoom/scroll
* Responsive layout
* Dialogue should not overflow

Writing requirements:
The writing should be:

* Emotional but not melodramatic
* Clear and readable
* Suitable for a teen-friendly fantasy visual novel
* Character-driven
* Atmospheric
* Mysterious
* Not too dark or disturbing

Avoid:

* Generic fantasy clichés
* Excessive exposition
* Long walls of text
* Random lore dumps
* Overly complicated mechanics
* Combat
* Inventory systems
* Open world systems
* Gacha systems
* Copying Genshin Impact or Coffee Talk directly

Technical requirements:

* Deliver complete working code
* No missing functions
* No placeholder TODOs that break the game
* No external assets unless using safe public CDNs
* Prefer no external dependencies
* Must run by opening the HTML file in a browser
* Include all CSS and JavaScript
* Use clean, understandable code
* Comment important systems clearly
* Make it easy to expand with more characters, nights, and endings

Ending system:
Implement at least 3 endings, for example:

1. Healing Ending — the player helps the characters face the truth with compassion
2. Hidden Truth Ending — the player protects everyone but leaves the mystery unresolved
3. Broken Memory Ending — the player pushes too hard or mistrusts the wrong person

Endings should depend on accumulated choices, not a single final button.

Prototype quality bar:
This should feel like a vertical slice of a real indie visual novel, not a toy demo.

Prioritize:

1. Strong atmosphere
2. Beautiful presentation
3. Clear story flow
4. Meaningful choices
5. Character appeal
6. Smooth UI
7. Easy expandability

After the code, briefly explain:

* The core gameplay loop
* The story variables
* How endings are calculated
* How to add a new character
* How to add a new night
* How to replace placeholder art with real drawings
