# Nova Tutor: UI evaluation and suggestions

Date: 2027-01-01. Prepared by Claude for Peter. Progress updated the same evening.

## Progress

Nine of the 15 items are done, three are partly done and three are not started. The work is only on this Mac. Nothing is released.

"Saved" means committed on this Mac. "Not saved yet" means the change is in the project folder but not committed.

| Item | Status | What changed | What is left |
| --- | --- | --- | --- |
| 1. Conversation disappears | **Done** | The chat stays when the panel closes or the page changes. Saved. | Optional: a "Start over" button and a "Now on…" line |
| 2. Step numbers | **Done** | Numbers and bullets show. Saved. | Nothing |
| 3. Technical words | **Partly** | The "GPT-6.1 Terra" line is gone. Saved. | "Nova Tutor is an AI and can make mistakes", and the page for teachers and schools |
| 4. Page numbers that disagree | **Done** | The page number is gone from the panel. A small "AI" badge replaces that line. Saved. | Nothing |
| 5. Repeated messages | **Done** | One waiting or error message, in the chat. A "Try again" button sends the same question. Saved. | Nothing |
| 6. Questions to tap | **Done** | Four questions to tap on each page, two on quizzes, and three short replies after each answer. Saved. | Watch real students use it |
| 7. Face and voice | **Partly** | A new logo, Nova the Star, has a smiling face. It is on the button and in the header. Saved. | The face beside answers, poses, and "Read to me" |
| 8. Simpler question box | **Done** | The box stays at the bottom, starts at one line and grows. Return sends, and Shift + Return adds a line. "Show Nova Tutor this page" replaces the "+". The microphone is larger. On a desktop, the cursor is ready in the box. Saved. | Nothing |
| 9. Phone layout | **Done** | On a phone, the lesson stays above the chat. The student can drag the chat up or down, or tap its handle. A tall chat shows a small lesson picture when the page has one. An answer starts at its first line. Saved. | Try it on a real phone, with the keyboard open. A phone on its side still shows the chat over most of the lesson |
| 10. Desktop space | Not started | | All of it |
| 11. Easier to scan | **Done** | Larger text (17 pixels). Each numbered step is a card. The question for the student is in a yellow "Your turn" box. Nova Tutor is told to keep most answers under 80 words. Saved. | Check with real AI answers. Later: small pictures, such as a number line |
| 12. Today page card | Not started | | All of it |
| 13. When AI chat is off | Not started | | All of it |
| 14. Teacher console | **Partly** | A demo list, "Needs help", shows questions that students choose to send. Saved. | The full page, real data and privacy rules |
| 15. One name everywhere | **Done** | "Nova Tutor" is used in the panel, the consoles, the privacy notice and the terms. Saved. | Nothing |

**Also done, at Peter's request:** the "You" and "Nova" labels are gone from the chat, and so is the quiz message "Nova can give hints without giving or checking the answer". The hint-only rule still works on quizzes.

**New, not in the first review:** "Ask my teacher", a demo button under the latest answer. Saved.

**Suggested next step:** item 10, using desktop space better.

The rest of this file is the first review. Its "Now" and "What happens" notes, and its pictures, show the screen **before** these changes.

## Summary of the first review

Nova Tutor is neat and easy to read, but it looks like a general chat box. It does not yet feel like a tutor for a child in Grades 3–8. Three things hurt most:

1. **Students lose their work.** Closing the panel or going to the next page erases the whole conversation.
2. **Students must start from an empty box.** There are no ready questions to tap, so a child who does not know what to ask gets no help.
3. **Nova Tutor has little character and is hard to find.** On the student Today page it is a small grey link at the very bottom.

My advice is to fix the five problems in Part 1 first, then redesign the panel as described in Part 2.

## What I checked

I opened the local site with Grade 4 Lesson 3 (AI chat on) and Grade 5 Lesson 4 (AI chat off). I used desktop and phone sizes, and looked at light mode, dark mode and Spanish. I also read the code for the panel.

The answers came from a test reply that I wrote. This review is therefore about the **screen**, not the quality of the AI's teaching. I did not test the microphone, a real tablet, or the tutor with real students.

## What already works well

- The blue Nova Tutor button in the lesson is clear and stands out from the other controls.
- On a desktop the panel opens beside the lesson and does not cover it.
- The page image is sent only when the student chooses to send it.
- Spoken questions become a draft that the student can check before sending.
- On test and quiz pages, the panel is built to say that it gives hints, not answers. I confirmed this in the code, not on screen. *(Update: Peter later asked to remove this message. The rule itself has not changed.)*
- If a question fails, the student's words go back into the box.
- The panel buttons I measured are at least 44 pixels high, a good size for touch.

## Part 1. Fix first

These are problems with how it works now, not matters of taste.

### 1. The conversation disappears

*Status: Done.*

**What happens:** I asked a question, closed the panel and opened it again. The conversation was gone. Going to the next page also erased it. Nothing warns the student.

**Why it matters:** Students will often close the panel to see the lesson better, then come back for the answer.

**Suggestion:** Keep the conversation until the student leaves the lesson. When the page changes, add a small line such as "Now on: Number Line". Add a "Start over" button. Keep it in memory only, so privacy does not change.

### 2. Numbered steps lose their numbers

*Status: Done.*

**What happens:** Nova Tutor is told to use numbered steps, but the screen hides the numbers. Bullet points are hidden too. See the answer below: three steps, no 1, 2, 3.

![Answer with missing step numbers](output/nova-tutor-ui-review-20270101/04-panel-answer.jpg)

**Why it matters:** Step-by-step help is the main job of a math tutor.

**Suggestion:** Show the numbers and bullets. This is a very small style change.

### 3. Students see technical words

*Status: Partly done.*

**What happens:** After the first answer, the line at the top says "GPT-6.1 Terra · this session only". A child cannot use this information.

**Suggestion:** Remove it from the student's view. Put the model name on an "About Nova Tutor" page for teachers and schools. In the panel, say only "Nova Tutor is an AI and can make mistakes."

### 4. Two page numbers that do not agree

*Status: Done.*

**What happens:** On the second page of the lesson, the panel says "Page 2", the title says "Page 1", and the label says "Your World · 1 of 3".

![Three different page labels, and an error](output/nova-tutor-ui-review-20270101/05-next-page-error.jpg)

**Suggestion:** In the panel, use the same words as the lesson: "Your World · 1 of 3".

### 5. Waiting and error messages are repeated

*Status: Done.*

**What happens:** While waiting, the panel says "Nova is thinking…" and also "Thinking of a helpful next step…". After an error it says "Nova could not respond" at the top and "Nova took too long" at the bottom. There is no "Try again" button beside the error.

**Suggestion:** Show one message, in the conversation. For errors, add a "Try again" button that sends the same question.

## Part 2. Redesign the panel

### 6. Give students questions to tap

*Status: Done.*

**Now:** The panel opens with one sentence, an empty box and a lot of white space.

![Empty panel](output/nova-tutor-ui-review-20270101/02-panel-empty.jpg)

**Suggestion:** Show three or four large buttons:

- Give me a hint
- Explain this page
- What does this word mean?
- Show me another example

On test and quiz pages, show only "Give me a hint" and "What does this word mean?".

After each answer, offer two or three short replies, such as "I get it", "Explain it another way" and "Say it in Spanish". This is the change I expect to help students most, above all younger children and English learners.

### 7. Give Nova Tutor a face and a voice

*Status: Partly done.*

**Now:** The symbol is a set of blue rings, like a target. The fox on the same screen is far friendlier, but it has no link to the tutor.

**Suggestion:** Design one friendly Nova Tutor character. Use it on the button, in the header and beside each answer, with simple "listening" and "thinking" poses. Keep the rings as a small badge if you like them. Also add a "Read to me" button on every answer, because some students will find reading the answers hard. Your choice: a new character, or the fox.

### 8. Make the question box simpler

*Status: Done.*

**Now:**

- The box starts near the top, then jumps to the bottom after the first question.
- Pressing Return adds a new line instead of sending.
- "Page image · Not sent" and a plain "+" do not explain that the student can share the picture.
- On a desktop, opening the panel does not place the cursor in the box.

**Suggestion:** Keep the box at the bottom at all times and start it at one line. Let Return send, and Shift + Return add a line. Replace the "+" with a button that says "Show Nova Tutor this page". Make the microphone larger, because many children speak more easily than they type.

### 9. Keep the lesson visible on a phone

*Status: Done.*

**Now:** When an answer arrives, the panel grows until it covers the whole lesson. The student cannot see the picture that the answer is about.

![Phone: the answer covers the lesson](output/nova-tutor-ui-review-20270101/06-phone-answer.jpg)

**Suggestion:** Open at half height, and let the student drag it up or down. Keep a small picture of the lesson page at the top when the panel is tall.

### 10. Use desktop space better

*Status: Not started.*

**Now:** At 1440 pixels wide, opening the panel makes the lesson about 26% narrower. Empty space then appears below the lesson controls.

**Suggestion:** Fold the left menu to icons while Nova Tutor is open, and give that space back to the lesson.

### 11. Make answers easier to scan

*Status: Done.*

**Now:** Every answer is a plain text block with small text (about 15.5 pixels).

**Suggestion:** Use 17–18 pixel text and short answers. Show steps as numbered cards. Put Nova Tutor's question to the student in its own coloured box, so the child knows it is their turn. Later, add small pictures such as a number line.

## Part 3. Around the lesson

### 12. Student Today page

*Status: Not started.*

**Now:** "Talk to Nova Tutor" is a small link at the bottom. It opens the lesson, but not the tutor.

![Student Today page](output/nova-tutor-ui-review-20270101/01-student-today.jpg)

**Suggestion:** Give it its own card beside "Daily challenge" and "My words", with the character and a line such as "Stuck? Ask me for a hint." The card should open the lesson with the tutor already open.

### 13. When AI chat is off

*Status: Not started.*

**Now:** The same "Nova Tutor" button opens a short list of fixed hints. Most lessons get the same two general hints. Students may think the tutor is broken.

![AI chat off](output/nova-tutor-ui-review-20270101/07-ai-off-hints.jpg)

**Suggestion:** Call this button "Lesson hints" and keep the Nova Tutor name for the real tutor. Over time, write hints for each page.

### 14. Teacher console

*Status: Partly done.*

**Now:** "Nova Tutor controls" is a small window of sample switches that change nothing. "37 Nova Tutor questions" is a sample number, and it cannot be opened.

**Suggestion:** Make it a full page with three parts: what students are asking about, who may need help, and the settings. Before teachers can see what students ask, decide the privacy rules. Today the conversations are not stored.

### 15. Use one name everywhere

*Status: Done.*

The teacher and student consoles now say "Nova Tutor" in English and Spanish. The lesson panel still says only "Nova" in places such as the answer label and "Nova is thinking…". I suggest changing those in the same work as Part 1.

## Suggested new panel

```text
+--------------------------------------+
| (face) Nova Tutor        Start over X |
|        Your World · 1 of 3            |
+--------------------------------------+
| (face) Hi! What can I help with?      |
|                                       |
|  [ Give me a hint     ]               |
|  [ Explain this page  ]               |
|  [ What does this word mean? ]        |
|  [ Show me another example ]          |
|                                       |
|         (conversation goes here)      |
|                                       |
+--------------------------------------+
| [ Show Nova Tutor this page ]         |
| [ Ask about this page...  ] (mic) [>] |
| Nova Tutor is an AI. It can be wrong. |
+--------------------------------------+
```

## Suggested order

| Step | Work | Size |
| --- | --- | --- |
| 1 | Part 1 fixes (items 1–5) and the name in the lesson panel (15). **Mostly done: part of item 3 is left.** | Small |
| 2 | Tap questions, simpler question box, larger text (6, 8, 11) | Medium |
| 3 | Phone and desktop layout (9, 10) | Medium |
| 4 | Character, "Read to me", Today card, hints button (7, 12, 13) | Medium; needs artwork |
| 5 | Teacher page (14) | Large; needs privacy decisions |

After step 2, watch a few students in Grades 3–5 use it, including Spanish speakers. Check whether they can ask a first question without help, and whether they return to the lesson afterwards.

## Decisions for Peter

1. **Character:** a new Nova Tutor character, or the fox? I suggest a new one, so that the tutor is the same in every lesson. **Logo decided:** Nova the Star. Still open: whether the star also becomes the character, with poses.
2. **Conversation:** may it stay until the student leaves the lesson? I suggest yes, in memory only. **Decided: yes, and done.**
3. **AI off:** may the button be called "Lesson hints" when there is no AI chat? I suggest yes. **Still open.**
