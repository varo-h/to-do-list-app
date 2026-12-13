(written by ai)

# To-Do List

A lightweight, browser-based task manager for organizing tasks, events, notes, and deadlines in one place. It runs entirely in the browser and has no build step or server dependency.

## Features

### Tasks

- Add tasks quickly, one task per line
- Add a task manually and fill in its details in the task editor
- Cancel a new task draft to discard it; canceling edits to a saved task only closes the editor
- Cancel a manually added event draft to discard it; canceling edits to a saved event only closes the editor
- Assign a category, priority, difficulty, due date, and notes
- Mark tasks as complete or incomplete
- Edit task details in-place
- Add, complete, and remove subtasks
- Track progress manually or automatically from subtasks
- Click a priority or difficulty pill to update it inline
- Mark a task with the corner button; overdue marked tasks are moved to the next day
- Delete tasks with a five-second Undo bar
- Undo and redo changes with keyboard shortcuts
- View overdue and due-within-24-hours highlighting
- View task details such as due time, reminders, recurrence, subtasks, and notes

### Quick Jot

Quick Jot creates tasks in batches.

```text
Work:
Prepare report (30/11/26 14:30)
- Gather figures
- Draft summary
Reply to emails
```

- Category lines end with a colon, such as `Work:`
- A category header can include a default due date:
  `Work (30/11 13:00):`
- A date on an individual task overrides the category due date
- Lines beginning with `- ` become subtasks of the task above them
- Press `Ctrl+Enter` or `Cmd+Enter` to add the batch
- Use **Clear** to reset the Quick Jot box

Supported task date formats include:

- `DD/MM` or `DD/MM/YY`
- `YYYY-MM-DD`
- `DD/MM[/YY] HH:MM`
- Time-only values such as `(14:30)`

Date-only entries are stored at 23:59.

### Batch defaults

The optional defaults section applies settings to every task in a Quick Jot batch:

- Existing or new category
- Priority from 1 to 10
- Difficulty from 0 to 10
- Due date
- Today, Tomorrow, and Next Week due-date presets
- Due notification
- Reminder offsets in minutes
- `+1h`, `+1d`, and `+1w` reminder presets
- Daily, weekly, monthly, and yearly recurrence
- Weekly weekday selection

Individual task dates can override batch defaults.

### Categories

- Create standalone categories from the category manager, or create them while editing a task or Quick Jot batch
- Filter tasks by one or more categories
- Show all categories or only uncategorized tasks
- Filter to recurring tasks
- Assign a preset color to each category
- Merge two categories
- Delete a category, which moves its tasks to uncategorized

### Sorting and due-date display

Tasks can be sorted by:

- Deadline, earliest or latest
- Priority, high to low or low to high
- Difficulty, high to low or low to high
- Category, A to Z or Z to A
- Creation time, newest or oldest

The due-date display can be changed to:

- Absolute date
- Countdown
- Day and date
- Relative text and time

Completed tasks are placed after active tasks when sorting.

### Recurring tasks

Tasks can recur:

- Daily
- Every selected number of weeks on chosen weekdays
- At the end of every selected number of months
- On the same day every selected number of months
- Yearly

When a recurring task is completed, a completed copy is recorded on that occurrence's scheduled date, even if it is completed earlier or later. The active task advances to its next due date; completing it again records another ghost for that occurrence. Subtasks and progress reset for the next occurrence. Daily and weekly due labels show the recurrence and scheduled time instead of a specific calendar date.

### Notifications

- Enable browser notifications from the header
- Enable notifications per task
- Add one or more reminder offsets in minutes
- A reminder notification can fire at the due time and at configured offsets before the deadline

Notification availability depends on browser support and notification permission.

### Events

The Events tab provides a separate view for scheduled events.

Quick Jot syntax can be switched to event mode with an `event:` header:

```text
event:
Team meeting (29/11/26 10:00-11:00) @ Meeting Room
Dentist (30/11/26 14:30)
Weekend trip (5/12/26-7/12/26) @ Cabin
```

Event entries support:

- Date only
- Date range
- Short date range
- Time only
- Time range
- Date and time
- Date/time to date/time
- Optional location using `@`
- Description text

Events can be:

- Sorted closest first or most recently added
- Edited in-place
- Moved to past-events history after they end
- Deleted
- Configured to recur weekly, monthly by date, monthly by nth weekday, or yearly
- Limited with a repeat-until date
- Excluded on selected skip dates

Press `Ctrl+Enter` or `Cmd+Enter` in Event Jot or an event editor to save or add.

### Calendar

The Calendar tab shows tasks and events in a month grid.

- Navigate with **Prev**, **Today**, and **Next**
- See tasks with due dates
- See full and recurring event occurrences
- See overdue, completed, marked, and overlapping event styles
- Add calendar headings directly to each day
- Click an entry to jump to and highlight it in Tasks or Events
- Expand cells with more than seven entries using **More**

Calendar headings can be entered with text and optional rules:

```text
Review (M, 11/11)
Exam period (3)
```

- `(M, 11/11)` repeats on Mondays until 11 November
- `(3)` repeats every 3 days
- Common weekday abbreviations include `M`, `Tu`, `W`, `Th`, `F`, `Sa`, and `Su`
- Heading rules can be edited directly in the calendar cell

### Notes

- Create, select, edit, save, and delete notes
- Notes save automatically after a short pause
- Manually save with **Save**
- Drag and reorder note entries; hold briefly or move after starting a drag
- Automatic bullet continuation for `-` and `*` lists
- Automatic numbered-list continuation
- Press `Tab` on a bullet to indent it

### Pinboard

A floating pinboard is available across the app.

- Use it for temporary scratch text
- Minimize or restore it with `-` and `+`
- Content saves automatically after a short pause

### Daily snapshots

The app keeps the latest daily task snapshot at 23:59. Use **Restore Yesterday** to replace the current task list with that snapshot after confirmation.

This restores tasks only; it does not replace notes or settings.

### Import and export

- **Export** downloads `tdbg-backup.json`
- **Import** accepts a JSON backup
- Backups include tasks, notes, and settings
- Importing a backup replaces the current tasks and notes and applies backup settings

## Running the app

Use the live app here: **[To-Do List](https://jdiejwnixo.github.io/to-do-list-app/)**.

There is no need to download or install anything. Open the link in a modern browser to get started.

## Data storage

The app stores data in the browser with `localStorage`:

| Data | Storage key |
| --- | --- |
| Tasks and events | `tdbg_tasks_v1` |
| Settings | `tdbg_settings_v1` |
| Notes | `tdbg_notes_v1` |
| Pinboard | `tdbg_pinboard_v1` |
| Daily snapshot | `tdbg_daily_snapshots_v1` |

Data is local to the browser profile and origin used to open the app. Clearing browser site data removes it. Pinboard data is not included in export/import backups.

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl+Enter` / `Cmd+Enter` | Add Quick Jot tasks or Event Jot entries |
| `Ctrl+Enter` / `Cmd+Enter` | Save an open task or event editor |
| `Ctrl+Z` / `Cmd+Z` | Undo |
| `Ctrl+Y` / `Cmd+Y` | Redo |
| `Ctrl+Shift+Z` / `Cmd+Shift+Z` | Redo |
| Enter | Add a subtask or continue a note list |
| Escape | Cancel an inline priority/difficulty edit |
| Tab | Indent a bullet in the note editor |

Undo and redo shortcuts do not run while typing in the Quick Jot, Event Jot, pinboard, or note fields.
