# Add feedback button to the top main menu

### Goal

Add a visible "Feedback" button to the top main menu so users can find the entry point for submitting feedback about their experience. This story only adds the button; the feedback submission logic is out of scope and will be delivered in a later story.

### Scope

- Add one button labelled "Feedback" to the main menu bar at the top of the application.
- The button is rendered for all users who see the main menu.
- Use the existing menu button/component styling so it matches neighbouring menu items.

### Constraints

- The target repository was not readable during planning (indexing disabled), so the exact menu component and file location must be confirmed by the implementer.
- No backend calls, no form, no modal, no navigation target: the button has no behaviour yet.
- Do not change the layout or order of existing menu items beyond inserting the new button.
- Reuse existing UI components; do not add new dependencies.

### Acceptance criteria

- AC-1: Given a user is on any page that shows the top main menu, When the page renders, Then a "Feedback" button is visible in the main menu bar.
- AC-2: Given the main menu is rendered, When the user clicks the "Feedback" button, Then no error is thrown and no other visible state changes (no-op placeholder).
- AC-3: Given the main menu is rendered on a narrow viewport, When the menu collapses or wraps, Then the Feedback button stays reachable like the other menu items.
- AC-4: Given the existing main menu items, When the feedback button is added, Then their labels, order and behaviour are unchanged.

### Non-goals

- Feedback form, rating, or text input.
- Submitting, storing, or sending feedback anywhere.
- Permissions or role-based visibility rules for the button.
- Changes to menus other than the top main menu.
