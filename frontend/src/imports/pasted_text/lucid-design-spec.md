LUCID: Glassmorphic Intelligence

Product Overview

The Pitch: An advanced AI chat interface that demystifies the "black box" of LLM reasoning by exposing real-time memory retrieval, RAG knowledge construction, and context fusion. 

For: AI engineers, data scientists, and power users who need to verify how an AI arrives at its conclusions and what context it is utilizing.

Device: desktop

Design Direction: Glassmorphic Intelligence. Bright, clean, futuristic interface using translucent frosted glass panels over fluid gradient backgrounds, focusing on seamless presentation of complex AI memory and RAG data.

Inspired by: Linear, Apple VisionOS UI



Screens





Baseline Chat: Standard, focused AI interaction with hidden cognitive layers



LUCID Activation: Visual transition state engaging the right panel and gradient background



Cognitive Retrieval: Real-time visualization of memory and RAG knowledge fetching



Context Fusion: Finalized prompt assembly and executed AI response display



Key Flows

Switching to LUCID Mode: Revealing the AI's thought process





User is on Baseline Chat -> sees left-aligned chat, right panel collapsed



User clicks Top Toggle Switch -> Background shifts to vibrant fluid gradient, right panel expands



Right panel displays "Cognitive Layers View" awaiting input

Executing a Complex Query: Watching the AI think





User is on LUCID Active state -> enters "Analyze recent Q3 metrics"



User clicks Send -> Left panel shows typing indicator, Right panel animates "Memory Used" and "RAG Knowledge" fetching



Right panel compiles "Context Fusion" -> Left panel streams final response



Design System

Color Palette





Primary: #6366F1 - Indigo, used for user bubbles, active toggles, primary CTAs



Background: #F8FAFC - Base canvas beneath gradients



Surface: rgba(255, 255, 255, 0.65) - Glass panels



Surface Highlight: rgba(255, 255, 255, 0.85) - Hovered cards, active states



Text: #0F172A - Primary body text, deep slate



Muted: #64748B - Timestamps, secondary labels, border strokes



Accent: #10B981 - Success states, active RAG node indicators



Gradient 1: #A78BFA - Soft violet fluid blob



Gradient 2: #38BDF8 - Sky blue fluid blob



Gradient 3: #F472B6 - Pink fluid blob

Typography





Headings: Outfit, 600, 24-32px



Body: Plus Jakarta Sans, 400, 15px



Small text: Plus Jakarta Sans, 500, 13px



Buttons: Outfit, 500, 14px

Style notes: Heavy use of backdrop-filter: blur(24px). Panels have border: 1px solid rgba(255, 255, 255, 0.4). Generous border radius (24px on main panels, 16px on inner cards). Shadows are deeply diffused: box-shadow: 0 20px 40px -10px rgba(0, 0, 0, 0.05). Fluid animated CSS gradients sit beneath the fixed glass panels.

Design Tokens

:root {
  --color-primary: #6366F1;
  --color-background: #F8FAFC;
  --color-surface: rgba(255, 255, 255, 0.65);
  --color-surface-hover: rgba(255, 255, 255, 0.85);
  --color-text: #0F172A;
  --color-muted: #64748B;
  --color-border: rgba(255, 255, 255, 0.4);
  --font-heading: 'Outfit', sans-serif;
  --font-body: 'Plus Jakarta Sans', sans-serif;
  --radius-panel: 24px;
  --radius-card: 16px;
  --radius-pill: 99px;
  --shadow-glass: 0 20px 40px -10px rgba(0,0,0,0.05);
  --blur-heavy: blur(24px);
}





Screen Specifications

Baseline Chat

Purpose: Standard LLM interaction focusing entirely on the conversation.

Layout: Centered chat interface. Top header with toggle. Right panel collapsed (width 0). Background static light gray.

Key Elements:





Mode Toggle: Top center, Pill shape 32px height, #E2E8F0 background. "Baseline" active, "LUCID" inactive.



Chat Container: 800px max-width, centered.



Input Box: Fixed bottom, 64px height, glassmorphic styling, inner shadow.

States:





Empty: "How can I help you today?" heading, Outfit, 32px, center-aligned.



Loading: Pulsing ellipsis rgba(15, 23, 42, 0.5).



Error: Red text #EF4444 below input box.

Components:





User Bubble: #6366F1 background, #FFFFFF text, 16px radius (bottom-right 4px).



AI Bubble: rgba(255,255,255,0.8) background, #0F172A text, 16px radius (bottom-left 4px).

Interactions:





Click LUCID Toggle: Triggers transition state, animates right panel expansion.



Hover Input: Border opacity increases to 0.8.

Responsive:





Desktop: Fixed 800px center chat.



Tablet: 100% width with 24px margins.



Mobile: Unchanged.

LUCID Activation

Purpose: Visual transition into the advanced AI mode.

Layout: Split screen. Left Panel (Chat) 60%. Right Panel (Cognitive Layers) 40%. Fluid background blobs fade in and begin animating.

Key Elements:





Fluid Background: Fixed div with absolute positioned SVG radial gradients, animation: pulse 10s infinite alternate.



Left Panel (Glass): Takes on backdrop-filter: blur(24px), background: rgba(255,255,255,0.65).



Right Panel (Glass): Slides in from right, 400px width, matching glassmorphic specs.

States:





Loading: Right panel shows skeleton loaders for Cognitive Layers.

Components:





Mode Toggle: "LUCID" now active, glowing #6366F1 text.

Interactions:





Toggle Animation: Fluid 300ms cubic-bezier slide.

Responsive:





Desktop: 60/40 split.



Tablet: Right panel becomes an overlay drawer.



Mobile: Right panel accessed via floating FAB.

Cognitive Retrieval

Purpose: Show real-time backend fetching while AI processes the prompt.

Layout: Split screen. Chat active on left. Right panel split into vertical thirds: Memory, RAG, Fusion.

Key Elements:





Memory Used Card: Top right. Shows chronological vector fetch.



RAG Knowledge Graph: Middle right. Node-based visualization. Nodes pulse #38BDF8.



Context Fusion Pipeline: Bottom right. Progress bar filling up.

States:





Loading: Skeleton pulses within the Memory and RAG cards. "Fetching relevant vectors..." text.



Error: Failed node turns #EF4444, warning icon.

Components:





Data Node Card: rgba(255,255,255,0.5), 1px border, 12px radius. Contains source file icon and relevance score (85%).

Interactions:





Hover Node Card: Expands to show text snippet. Highlight #A78BFA border.

Responsive:





Desktop: All layers visible simultaneously.



Tablet: Accordion style right panel, one layer open at a time.



Mobile: Accordion style drawer.

Context Fusion

Purpose: Displays the finalized backend prompt context and the resulting AI answer.

Layout: Split screen. Left panel streams response. Right panel shows completed data assembly.

Key Elements:





Final Prompt Preview: Bottom right. Code block style, monospace font 13px, showing exactly what was injected into the LLM context window.



Citation Badges: Small glass pills [1], [2] inline with AI text on the left panel, linking to RAG nodes on the right.

States:





Empty: (Not applicable for this flow step).



Loading: Streaming text effect on the left.

Components:





Citation Pill: 16px height, 16px width, circle, rgba(99, 102, 241, 0.2) background, #6366F1 text.

Interactions:





Click Citation: Smooth scrolls Right Panel to the exact RAG document card, flashes card background.



Hover Prompt Preview: Reveals "Copy" button top right of the code block.

Responsive:





Desktop: Full side-by-side view.



Tablet: Citations trigger a bottom sheet modal showing the source.



Mobile: Bottom sheet for citations.





Build Guide

Stack: HTML + Tailwind CSS v3 + Framer Motion (for fluid animations)

Build Order:





Design System & Backgrounds: Establish the fluid gradient background and the core Glassmorphic container classes (backdrop-blur-2xl, bg-white/65).



Baseline Chat Screen: Build the 800px centered layout. Perfect the typography (Outfit / Plus Jakarta Sans) and input interactions.



Toggle & Split Layout (LUCID Mode): Implement the state transition. Build the 60/40 grid layout. Ensure glass panels render correctly over the animated background.



Cognitive Right Panel Components: Build the Data Node Cards, RAG graph visualizer, and Code Block components.



Citations & Interactivity: Wire up the hover and click states linking left-panel chat citations to right-panel RAG cards.

