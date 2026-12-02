# Add WhatsApp button to homepage linking to hotel WhatsApp channel

### Goal

Visitors to the homepage can see a WhatsApp button and click it to open the hotel's WhatsApp channel. This story only places the button. It does not implement any WhatsApp integration.

### Scope

- Add one WhatsApp button to the homepage.
- The button links to the hotel WhatsApp channel URL, read from a single configuration value.
- The button shows a WhatsApp icon or label so its purpose is clear.

### Constraints

- No WhatsApp Business API, messaging, or webhook integration.
- Do not change the booking flow.
- Reuse the existing button and icon styles if the codebase has them.
- The target repository could not be read during planning, so the implementer must confirm where the homepage component lives.
- The link opens in a new tab with rel="noopener noreferrer".

### Acceptance criteria

- AC-1: Given a visitor opens the homepage, When the page finishes loading, Then a WhatsApp button is visible.
- AC-2: Given the WhatsApp button is visible, When the visitor clicks it, Then a new tab opens at the configured hotel WhatsApp channel URL.
- AC-3: Given the homepage is viewed at a mobile-width screen, When the page renders, Then the button is visible and does not overlap other content.
- AC-4: Given the button is rendered, When a screen reader reads it, Then it announces a meaningful label such as "Chat with us on WhatsApp".
- AC-5: Given the channel URL is not configured, When the homepage renders, Then the button is hidden instead of linking to an empty or broken URL.

### Non-goals

- Sending or receiving WhatsApp messages.
- Click tracking or analytics for the button.
- Redesigning the homepage or changing other sections.
- Changing the booking flow.
