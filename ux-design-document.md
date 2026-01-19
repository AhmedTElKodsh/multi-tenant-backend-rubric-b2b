# UX Design Document: Tenant Stamp Account Manager Dashboard

## Overview
This document outlines the comprehensive UX design for the Tenant Stamp Account Manager (AM) dashboard. The design is mobile-first, prioritizing the needs of account managers who are client-facing and often work in the field. The focus is on speed, accessibility, and essential functionalities without clutter from unrelated features.

## Research Insights
- **Primary Users**: Account Managers (highest-velocity, daily usage in client meetings).
- **Critical Requirements**: Mobile-first design, pending orders, client summaries, quick actions, real-time status.
- **Layout**: Card-based on mobile, table on desktop.
- **Constraints**: No warehouse/admin features; large touch targets; offline read-only mode.
- **Platform**: Responsive web app, optimized for touch.

## User Journey Mapping
Account Managers' workflow during client meetings:

1. **Pre-Meeting Preparation**: Arrive at client site, check dashboard for pending orders and client summary.
2. **During Meeting**: Quickly access order details, perform quick actions (approve, quote, update status).
3. **Post-Meeting**: Update order status, log notes, schedule follow-ups.
4. **Offline Mode**: View read-only order status when connectivity is poor.

Key touchpoints:
- Dashboard home for overview.
- Order detail for in-depth review.
- Client summary for context.
- Quick actions for efficiency.

## Design Principles
- **Mobile-First**: Design for mobile, adapt to desktop.
- **Speed and Simplicity**: Minimize steps; prioritize urgent actions.
- **Visual Hierarchy**: Urgent (red), pending (yellow), completed (green).
- **Accessibility**: Large touch targets (44px min), high contrast, clear labels.
- **Offline Consideration**: Cache data for read-only access.

## Interaction Patterns
- **Swipe Gestures**: Swipe left on cards for quick actions (e.g., approve/reject).
- **Pull to Refresh**: Update data in real-time.
- **Quick Actions**: Floating action button for new order/quote.
- **Search and Filter**: Top search bar for orders/clients.
- **Navigation**: Bottom tab bar for main sections.

## Wireframes
Wireframes are provided as Excalidraw diagrams (attached as .excalidraw files).

### Key Screens
1. **Dashboard Home** (dashboard-home.excalidraw): Overview of pending orders in card layout (mobile) or table (desktop).
2. **Order Detail** (order-detail.excalidraw): Detailed view of an order with actions.
3. **Client Summary** (client-summary.excalidraw): Client information and order history.

## Mobile Responsiveness Guidelines
- **Breakpoint**: Mobile (<768px): Card layout. Desktop (>=768px): Table layout.
- **Touch Targets**: Minimum 48px height, 44px width.
- **Typography**: Font size 16px+ for readability.
- **Spacing**: 16px margins, 8px padding.
- **Colors**: Primary: Blue (#007BFF), Urgent: Red (#DC3545), Success: Green (#28A745).

## Rationale
Based on research, the design focuses exclusively on AM needs to reduce cognitive load. Mobile-first ensures usability in field conditions. Offline mode supports continuity. Card layout improves scannability on mobile, while tables provide density on desktop.

## Next Steps
- Prototype in Figma/Adobe XD.
- User testing with AMs.
- Iterate based on feedback.