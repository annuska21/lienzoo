# Changelog

Every version released on <https://lienzoo.app>, newest first. Lienzoo follows [semantic versioning](https://semver.org/): 1.x.0 brings new features, 1.x.y brings fixes.

## [1.5.0] · 2027-01-01

### Added
- Free canvas: texts and images come in one after another, in the order you choose, or along with the voice.
- Three new entrances: down, from the left and from the right.
- When importing a PowerPoint with "Edit the texts", entrance animations are kept, without clicks.
- Conversations and stories start with a big button, learners move on with "Next line", and you can lock "Next" until they reach the end.

### Changed
- On slides with a layout, the first block now also comes in with the animation you have chosen.

## [1.4.0] · 2026-12-30

### Added
- Add stories made with Lienzoo Stories to your course: when learners reach an ending, the slide counts as viewed.

## [1.3.9] · 2026-12-25

### Added
- Video inside conversations: each scene can be a photo with speech bubbles or a video.
- Conversations: say whether an ending is good, could be better or didn't go well.
- Choose how many attempts each practice question allows.
- The preview shows the course on a computer, tablet or phone, in portrait or landscape.

## [1.3.8] · 2026-12-21

### Added
- Talking avatars: Clara, a drawn presenter, in conversations or on a slide.
- Narration on slides, with the browser's voice or your own audio.

## [1.3.7] · 2026-12-20

### Added
- Conversation with a photo, built scene by scene: one question per scene, with people, objects and backgrounds picked from the image bank.
- A single image bank for the whole tool.
- Conversation: choose a voice for each person (uses the voices of the learner's browser), and people fade in softly.
- Last page of a course: it tells the learner which pages are still missing, with links to them.
- Features page rewritten and now complete in Spanish, English, French and Portuguese.

### Changed
- Learner's player reviewed for accessibility (text sizes, contrast, keyboard and screen-reader announcements).
- "Finish" lists what is missing instead of offering to finish anyway.
- New home page headline; the site and `llms.txt` also mention the HTML5 (web) export.

### Fixed
- A course with sections and a conversation could not be exported.

## [1.3.5] · 2026-12-17

### Added
- Course template: set a logo, line, footer, page number or background once and it appears across the whole course (slides, questions, games and content created with your AI).
- When importing a PowerPoint, Lienzoo detects what repeats (including a logo pasted by hand on every slide) and asks whether to turn it into a template.
- In horizontal navigation the template shows on every slide; in vertical navigation and on mobile, only once.

## [1.3.4] · 2026-12-17

### Added
- Accessible mode: below each PDF, PowerPoint or free-canvas page, its real text appears (title, lists, tables and links), followed by the image description.
- Wide tables scroll with the mouse, touch or keyboard.

### Changed
- In accessible mode and when zoomed in, "Previous" and "Next" appear only once, at the bottom.
- Swipe uses the course's font, colours and buttons, with a start screen, like the word wheel and the quiz show.

## [1.3.2] · 2026-12-16

### Changed
- Word wheel and quiz show redesigned: the full alphabet is always shown, "Finish" sits where "Next" is, buttons match the course, and animations are subtler.
- "Create with your AI": the final review is shorter and shows no codes.

### Fixed
- Images in the word wheel, Swipe and the quiz show are now saved with the course.

## [1.3.0] · 2026-12-15

### Added
- "Create with your AI": create or redesign a course with your own assistant (copy and paste), no API key needed.
- "What you can do" page with a clip for each feature.
- Enzoo, the mascot, at a few moments (export, help and notices).

### Changed
- New logo, favicon and heading font.

## [1.2.0] · 2026-12-13

### Added
- Interactive video: questions, facts and chapters on the timeline of an uploaded video.
- Swipe game: cards sent to one side or the other.
- 25 new illustrations in the image library.
- Website home with the presentation video and a drop zone for your file.
- First release of the source code in this repository.

### Changed
- The editor sidebar becomes "Content · Design · Course · Preferences".

### Fixed
- When importing a PDF, the course title joins the lines of the first page's title.

## [1.1.2] · 2026-12-12

### Added
- Framing and zoom for the cover image.

### Fixed
- The course cover is centred the same way as in the editor thumbnail.

## [1.1.1] · 2026-12-12

### Changed
- New website copy in all four languages.

## [1.1.0] · 2026-12-11

### Changed
- The editor's Design and Settings panels are organised in tabs.
- Export in a single window, with all warnings together.
- Questions: the correct answer is marked directly in the editor.

## [1.0.1] · 2026-12-10

### Fixed
- Pasting a translation after reopening the course.

## [1.0.0] · 2026-12-09

First open release.

- From PDF or PowerPoint to a SCORM 1.2 course in the browser, without uploading the file to any server.
- Editor with free canvas, questions, games and an image library.
- Multilingual projects: download the texts, translate them with your AI and publish one SCORM per language.
- Tool available in Spanish, English, Portuguese and French.

[1.3.5]: https://github.com/annuska21/lienzoo/releases/tag/v1.3.5
[1.3.4]: https://github.com/annuska21/lienzoo/releases/tag/v1.3.4
[1.3.2]: https://github.com/annuska21/lienzoo/releases/tag/v1.3.2
[1.3.0]: https://github.com/annuska21/lienzoo/releases/tag/v1.3.0
[1.2.0]: https://github.com/annuska21/lienzoo/releases/tag/v1.2.0
