# ⚙️ TaskFlow — System Components Architecture

This document provides a breakdown of the architecture, modules, and component interactions within the **TaskFlow** web application.

---

## 🏗️ High-Level System Architecture

```mermaid
graph TD
    A["User Interface (HTML5 / Glassmorphic CSS)"] --> B["App Controller (src/app.js)"]
    B --> C["TaskStore Manager (src/storage.js)"]
    B --> D["Sound Effects Synthesizer (src/sound.js)"]
    B --> E["Confetti FX Engine (canvas-confetti)"]
    
    C <--> F[("Browser LocalStorage")]
    C <--> G["JSON Importer / Exporter"]
```

---

## 🧱 Core System Components

### 1. Presentation Layer (UI & Styling)
- **Component**: [`index.html`](file:///Users/gomaa/todo-app/index.html)
  - **Role**: Provides semantic HTML5 structural layout.
  - **Elements**: Responsive sidebar drawer, search header, quick task entry bar, dynamic task card container, modal overlays (Task Modal & Category Modal), and floating toast notification container.
- **Component**: [`src/style.css`](file:///Users/gomaa/todo-app/src/style.css)
  - **Role**: Central design system and responsive styling engine.
  - **Features**: CSS custom properties for HSL color tokens, dark/light theme switching, glassmorphism (`backdrop-filter: blur()`), keyframe animations (`fadeIn`, `slideUp`, `pulse`), and custom scrollbars.

---

### 2. Application & Event Controller
- **Component**: [`src/app.js`](file:///Users/gomaa/todo-app/src/app.js)
  - **Role**: Coordinates user interactions, view routing, modal states, and DOM updates.
  - **Sub-modules**:
    - **View Filter Router**: Manages active view tab (`all`, `today`, `upcoming`, `starred`, `completed`, or category specific).
    - **Search & Sort Engine**: Performs real-time fuzzy filtering on task titles, descriptions, and subtasks, combined with multi-column sorting (due date, priority, title, creation date).
    - **Modal Manager**: Controls creating, prefilling, and saving detailed tasks with nested checklists.
    - **Toast Notification Engine**: Queues and displays non-intrusive floating feedback messages.
    - **Keyboard Shortcut Listener**: Binds global `⌘K` / `Ctrl+K` to search focus.

---

### 3. Data & Storage Layer
- **Component**: [`src/storage.js`](file:///Users/gomaa/todo-app/src/storage.js)
  - **Role**: Data access layer managing local persistence and statistics.
  - **Capabilities**:
    - `addTask()`, `updateTask()`, `deleteTask()`, `clearCompleted()`.
    - `getStats()`: Computes completion percentage, pending tasks, overdue count, and streak calculation.
    - `exportData()` / `importData()`: Handles JSON serialization and validation for backups.
    - **Demo Data Seeder**: Automatically initializes sample tasks on first launch.

---

### 4. Audio & Feedback Layer
- **Component**: [`src/sound.js`](file:///Users/gomaa/todo-app/src/sound.js)
  - **Role**: Zero-latency Web Audio API sound synthesizer.
  - **Audio Triggers**:
    - `playCheckSound()`: Ascending two-tone sine chime for completing tasks.
    - `playAddSound()`: Fast frequency sweep for task creation.
    - `playDeleteSound()`: Sawtooth pitch drop for task deletion.
- **Library**: `canvas-confetti`
  - **Role**: Particle celebration launcher when completing tasks or milestones.

---

## 📊 Data Model Schema

```typescript
interface Task {
  id: string;             // Unique ID (e.g. 'task-178636...')
  title: string;          // Required task title
  description?: string;   // Optional detailed notes
  dueDate?: string;       // ISO date string (YYYY-MM-DD)
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: string;       // Category ID ('work', 'personal', etc.)
  completed: boolean;     // Completion status
  starred: boolean;       // Pinned status
  subtasks: SubTask[];    // Checklist items array
  createdAt: string;      // ISO timestamp
}

interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

interface Category {
  id: string;
  name: string;
  color: string;          // Hex theme color
  icon: string;           // Lucide icon name
}
```
