# PLAN-codebridge

## Overview
CodeBridge is an AI-powered programming language learning platform. It allows users to select a known programming language and learn a new one through direct syntax mapping and translation. The project features an obsessive Apple India aesthetic (minimalist, monochrome) and utilizes the Kimi K2 API for AI features. No database is used; all state is stored via Zustand session storage.

## Project Type
WEB / BACKEND

## Success Criteria
- [ ] Language selection modal successfully saves state to Zustand.
- [ ] Learn tab correctly fetches and renders Kimi K2 LESSON data, including visual syntax mapping via SVG.
- [ ] Try tab correctly implements Monaco editor, calls Kimi CONVERT API, and features a curtain split animation.
- [ ] ExplainDrawer correctly maps source to target elements using SVG ArrowOverlay.
- [ ] Compete tab renders problem suggestions and links to LeetCode.
- [ ] Spring Boot backend successfully executes Java, Python, and Jython in isolated temporary directories and returns results within a 10-second timeout.
- [ ] The app is completely monochrome, adhering strictly to the Apple India aesthetic with 12px radii, Inter/JetBrains fonts, and specific Apple cubic-bezier animations.

## Tech Stack
- **Frontend**: React + Vite, Tailwind CSS (monochrome palette), Framer Motion, Monaco Editor, Zustand.
- **Backend**: Spring Boot (Java), endpoints for `/api/execute/{java,python,jython}`, uses `jython-standalone-2.7.3.jar`.
- **AI Integration**: Kimi K2 API.

## File Structure
```
CodeBridge/
├── backend/
│   ├── src/main/java/com/codebridge/
│   │   ├── CodeBridgeApplication.java
│   │   ├── controller/ExecuteController.java
│   │   └── service/ExecutionService.java
│   ├── src/main/resources/jython-standalone-2.7.3.jar
│   └── pom.xml
├── src/
│   ├── components/
│   │   ├── Nav.jsx
│   │   ├── TabNav.jsx
│   │   ├── Hero.jsx
│   │   ├── LanguagePicker.jsx
│   │   ├── learn/
│   │   │   ├── LearnTab.jsx
│   │   │   ├── LessonSidebar.jsx
│   │   │   ├── SyntaxMap.jsx
│   │   │   ├── LessonCard.jsx
│   │   │   └── QuizBlock.jsx
│   │   ├── try/
│   │   │   ├── TryTab.jsx
│   │   │   ├── SplitEditor.jsx
│   │   │   ├── ExplainDrawer.jsx
│   │   │   └── ArrowOverlay.jsx
│   │   └── compete/
│   │       ├── CompeteTab.jsx
│   │       ├── ProblemRow.jsx
│   │       └── SuggestedSection.jsx
│   ├── hooks/
│   │   ├── useConvert.js
│   │   ├── useExplain.js
│   │   └── useLesson.js
│   ├── lib/
│   │   └── kimiApi.js
│   ├── store/
│   │   └── sessionStore.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── tailwind.config.js
├── vite.config.js
└── package.json
```

## Task Breakdown

- [ ] **Task 1: Project Initialization & Base CSS**
  - **Agent**: `frontend-specialist` (`react-best-practices`, `tailwind-patterns`)
  - **INPUT**: Base requirement for React + Vite + Tailwind configured for monochrome, including Inter and JetBrains Mono fonts.
  - **OUTPUT**: Initialized Vite project, Tailwind configured with specific mono palette, `index.css` global styles (Apple cubic-bezier, fonts).
  - **VERIFY**: Run `npm run dev` and ensure default page loads locally with the correct fonts and styling approach.

- [ ] **Task 2: Zustand Store & Kimi API Wrapper**
  - **Agent**: `frontend-specialist` (`nodejs-best-practices`)
  - **INPUT**: `sessionStore.js` and `kimiApi.js` rules.
  - **OUTPUT**: `store/sessionStore.js` and `lib/kimiApi.js` created and exported with all necessary endpoints.
  - **VERIFY**: Project runs without errors and Zustand state can be inspected to hold defaults.

- [ ] **Task 3: Global Navigation & Hero Section**
  - **Agent**: `frontend-specialist` (`frontend-design`, `ui-ux-pro-max`)
  - **INPUT**: `Nav.jsx`, `TabNav.jsx`, and `Hero.jsx` UI rules.
  - **OUTPUT**: Components built using Framer motion with an active indicator that slides smoothly. Hero section displays staggered fade-up load.
  - **VERIFY**: Navigation renders, sticky tabs function, hero animates in, language picker opens.

- [ ] **Task 4: Language Finder Modal & Tab Routing**
  - **Agent**: `frontend-specialist`
  - **INPUT**: `LanguagePicker.jsx` requirements and `App.jsx` layout.
  - **OUTPUT**: User can select language pair. Upon selection, modal closes smoothly and the active tabs structure is revealed.
  - **VERIFY**: Zustand state updates target and source languages properly, hiding the Hero view.

- [ ] **Task 5: Learn Tab Layout & Content**
  - **Agent**: `frontend-specialist` (`frontend-design`)
  - **INPUT**: `LearnTab`, `LessonSidebar`, `QuizBlock`.
  - **OUTPUT**: Two-column layout with independent scrolling, lesson fetched from Kimi, quiz block states (correct/incorrect shake).
  - **VERIFY**: Sidebar clicks load new lessons, and completion state progresses accurately.

- [ ] **Task 6: Visual Syntax Mapping**
  - **Agent**: `frontend-specialist` (`frontend-design`)
  - **INPUT**: `SyntaxMap.jsx`.
  - **OUTPUT**: Two side-by-side code blocks with an animated SVG path drawing cubic beziers between mapped syntax tokens.
  - **VERIFY**: SVGs draw themselves clearly from source to target token on render and mappings are clear.

- [ ] **Task 7: Try Tab, Monaco Integration & Split Animation**
  - **Agent**: `frontend-specialist` (`react-best-practices`)
  - **INPUT**: `TryTab.jsx`, `SplitEditor.jsx`.
  - **OUTPUT**: Monaco initialized with dark theme. Convert triggers the center curtain split animation revealing the right pane.
  - **VERIFY**: User can type in left pane. Clicking convert animates split pane and shows backend/Kimi result correctly.

- [ ] **Task 8: Explain Drawer & Explain Arrows**
  - **Agent**: `frontend-specialist` (`frontend-design`)
  - **INPUT**: `ExplainDrawer.jsx`, `ArrowOverlay.jsx`.
  - **OUTPUT**: Drawer slides up 40% height. Arrow SVGs map tokens between split editors precisely based on DOM rects.
  - **VERIFY**: Hovering drawer row highlights corresponding SVG arrow effectively over the editor panes.

- [ ] **Task 9: Compete Tab**
  - **Agent**: `frontend-specialist`
  - **INPUT**: `CompeteTab.jsx` rules, hardcoded problem lists.
  - **OUTPUT**: Problem suggestion skeleton cards and hardcoded list with external routing.
  - **VERIFY**: Cards render correctly, hover states function, clicks open leetcode links.

- [ ] **Task 10: Spring Boot Execution Engine**
  - **Agent**: `backend-specialist` (`api-patterns`)
  - **INPUT**: Java Spring Boot backend for `/api/execute/{java,python,jython}`.
  - **OUTPUT**: Spring Boot server with file IO to isolated `/tmp/[uuid]` directories, robust 10s timeouts, captures stdout/stderr, cleans up in `finally` blocks.
  - **VERIFY**: Send a POST request to `/api/execute/java` with a valid Hello World class, and verify the `output` string returns "Hello World".

## Phase X: Verification (MANDATORY SCRIPT EXECUTION)
- [ ] Run `python .agent/scripts/checklist.py .`
- [ ] Lint: Pass
- [ ] Security: No critical issues
- [ ] Build: Success
- [ ] UI Rules: Monochrome aesthetic strictly applied, cubic bezier animations confirmed
/