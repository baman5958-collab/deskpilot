# Design system

A live version is at `/design`. Tokens are defined once in `src/app/globals.css`.

## Colour

| Token | Value | Use |
|---|---|---|
| brand-600 / 700 | #4540d6 / #3732b0 | Primary actions, links, focus ring |
| brand-50 | #eef0ff | Selected and hover backgrounds |
| ink / muted | #161a2b / #555d73 | Text |
| canvas / surface / line | #f6f7fb / #ffffff / #e3e6ef | Backgrounds and borders |
| success / warning / danger 700 | #146c3f / #845209 / #a81c1c | Status, always with a text label |

## Typography, spacing and shape

System font stack (no font download). Page title 24px bold in the app, section title 18px, body 16px,
controls and tables 14px. Spacing follows Tailwind's 4px scale. Controls use an 8px radius, cards 12px.

## Components

Button (primary, secondary, ghost, danger; three sizes), Input, Textarea, Select, Field, Card, Badge,
Skeleton, EmptyState, ErrorState.

## Responsive behaviour

| Width | Layout |
|---|---|
| under 768px | Collapsible menu, ticket rows stack as cards, filters in one or two columns |
| 768px and up | Real table, three chart columns |
| 1024px and up | Fixed sidebar, four metric and filter columns |

## Accessibility

Skip link, landmarks, one `h1` per page, visible focus, labelled controls with linked errors, live regions for
status, reduced-motion support, and controls of at least 36px (44px for the default size).

## Screens

| Desktop | Mobile |
|---|---|
| ![Dashboard](screenshots/desktop-dashboard.png) | ![Dashboard on mobile](screenshots/mobile-dashboard.png) |
| ![Tickets](screenshots/desktop-tickets.png) | ![Tickets on mobile](screenshots/mobile-tickets.png) |
| ![Ticket detail](screenshots/desktop-ticket-detail.png) | ![Ticket detail on mobile](screenshots/mobile-ticket-detail.png) |
| ![Assistant](screenshots/desktop-assistant.png) | ![Assistant on mobile](screenshots/mobile-assistant.png) |
