# Meditate Me 🧘‍♀️

A beautiful, vanilla JavaScript meditation app designed to help you build a consistent mindfulness practice. I built this because I kept switching between different meditation apps and wanted something that felt personal, calming, and actually useful for tracking my progress.

## What's Inside

This is a fully-featured meditation companion with everything you need to deepen your practice:

- **Meditation Timer** - Set your own duration or choose from presets (5-30 minutes). The app tracks all your sessions so you can see your progress over time
- **Breathing Guides** - Three different breathing patterns (4-7-8, box breathing, 5-5-5) with animated visual cues to keep you in rhythm
- **Ambient Sounds** - Mix and match from 6 different soundscapes (rain, ocean, forest, singing bowls, piano, white noise) to create your perfect meditation environment
- **Moon Phase Tracker** - Align your practice with lunar cycles. Each phase has specific meditation recommendations
- **Daily Rituals** - Build morning and evening routines with customizable checklists and streak tracking
- **Achievements & Badges** - Earn pearl badges as you hit milestones (100 minutes, 500 minutes, 7-day streak, etc.)
- **Progressive Muscle Relaxation** - Guided PMR sessions with visual body tracking and adjustable pacing
- **Community Meditation** - See how many people are meditating worldwide in real-time (simulated, but still motivating)
- **Mood-Based Music** - Tell the app how you're feeling and it uses Claude AI to generate personalized meditation recommendations
- **Mindfulness Reminders** - Get gentle nudges to check in with yourself throughout the day

## Design Philosophy

The whole app is built around the idea of "ethereal minimalism" - lots of breathing room, soft pink and pearl accents, flowing animations that feel natural. Nothing feels rushed or jarring. The interface is designed to be as calming as the meditation itself.

## Tech Stack

- **Vanilla JavaScript** - No frameworks, just clean, readable code
- **HTML5** - Semantic markup with SVG graphics for the logo and visualizations
- **CSS3** - Glassmorphism effects, smooth animations, responsive design
- **Canvas API** - Floating pearl particles for ambient visual interest
- **LocalStorage** - All your data stays on your device
- **Anthropic Claude API** - For AI-powered mood-based recommendations (optional, with fallback presets)

## Getting Started

### Installation

```bash
# Clone the repo
git clone <your-repo>
cd meditate_me

# Install dependencies
pnpm install

# Start the dev server
pnpm dev
```

The app will be available at `http://localhost:3000`

### Building for Production

```bash
pnpm build
```

## Features Explained

### Meditation Timer

Pretty straightforward - pick a duration and hit start. The circular progress indicator fills as you meditate. You can pause if you need a break, and everything gets saved to your session history.

### Breathing Guides

Each pattern has different timing:
- **4-7-8**: Inhale 4, hold 7, exhale 8. Great for anxiety
- **Box**: 4-4-4-4. Perfect for focus
- **5-5-5**: Simple and balanced

The animated circle expands and contracts with your breath. There's also text cues that change with each phase.

### Ambient Sounds

You can adjust the volume of each sound independently. In a real implementation, these would be actual audio files that fade in/out smoothly. Right now it's set up to handle that, just needs the audio files.

### Moon Phase Tracker

The app calculates the current moon phase based on a known new moon date and the lunar cycle (29.53 days). Each phase has meditation recommendations. The calendar shows the current month and highlights today's date.

### Rituals

Create your own morning and evening routines. Check items off as you complete them. The app tracks your streak - how many consecutive days you've completed all items. It's surprisingly motivating.

### Achievements

There are 10 different badges you can earn:
- **Time-based**: 100 min, 500 min, 1000 min
- **Streak-based**: 3, 7, 30, 100 day streaks
- **Session-based**: 10, 50, 100 sessions
- **Special**: Night Owl (meditate after 8pm), Early Bird (before 7am)

Each badge shows your progress toward unlocking it.

### PMR (Progressive Muscle Relaxation)

This one's cool - you get a body silhouette and the app guides you through tensing and releasing different muscle groups. Three difficulty levels adjust the timing. When you finish, you get a little celebration.

### Community Meditation

Simulates a live counter of how many people are meditating right now. The numbers update every few seconds. There's also a "community energy bar" that fills up based on collective meditation time. It's gamified but in a chill way.

### Mood-Based Music

This is where the AI comes in. You tell the app how you're feeling (calm, anxious, stressed, etc.) and it sends that to Claude with your meditation history. Claude recommends specific sounds, duration, breathing pattern, and a personalized meditation prompt.

The app stores your favorite recommendations locally so you can reuse them. If the API isn't available, it falls back to preset recommendations for each mood.

## Data & Privacy

Everything is stored in your browser's localStorage. Your API key (if you add one) is also stored locally and never sent anywhere except directly to Anthropic's API. The app doesn't track you or send data to any servers.

## Known Quirks

- The ambient sounds are set up but don't have actual audio files. You'd need to add those
- The community meditation numbers are simulated with random variation
- The moon phase calculation is accurate but simplified
- Some animations might be a bit much on slower devices

## Future Ideas

- Actually implement audio playback with proper fade in/out
- Add more breathing patterns
- Meditation history with charts and insights
- Export session data
- Dark mode (probably)
- Notifications using the Notification API
- Sync across devices (would need a backend)

## Development Notes

The code is organized into logical sections:
- Global state management at the top
- Initialization and navigation
- Each feature gets its own section
- Utilities at the bottom

I tried to keep the code readable and not over-engineered. There are some TODO comments where I knew I could improve things but didn't want to over-complicate.

The CSS is all in one file for simplicity. It's organized by component and uses CSS variables for colors and spacing. The design system is pretty minimal - mostly just soft pinks, whites, and some hot pink accents.

## License

MIT - do whatever you want with it

---

Built with ☕ and a lot of deep breathing. Hope this helps you find your zen.
