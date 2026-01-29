# KSTAR Energy Storage Solutions

Modern landing page for energy storage systems (ESS) with AI-powered calculator.

## Features

- **AI Calculator** - Intelligent system sizing for residential and commercial applications
- **Responsive Design** - Works on desktop, tablet, and mobile
- **Modern UI** - Dark theme with energy/tech aesthetics
- **Lead Generation** - Contact form with Telegram notifications
- **SEO Optimized** - Structured data, meta tags, semantic HTML

## Sections

1. **Hero** - Main value proposition with animated ESS diagram
2. **How It Works** - Technical explanation (Grid/Solar/ESS/EMS/STS)
3. **Solutions** - Residential vs Commercial toggle with benefits
4. **AI Calculator** - Real-time system sizing with detailed results
5. **Case Studies** - Real project examples with ROI data
6. **FAQ** - Common questions answered
7. **Contact** - Lead capture form

## Calculator Logic

### Residential
- Inputs: Daily consumption, critical load, backup time, solar, goal
- Outputs: Battery capacity, inverter power, backup time, cost, savings, payback

### Commercial
- Inputs: Peak load, critical load, backup time, grid limit, tariffs, solar, goal
- Outputs: Number of modules, total capacity/power, CAPEX, annual savings, payback

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Vercel Serverless Functions
- **API**: OpenAI (optional for enhanced AI explanations)
- **Notifications**: Telegram Bot API

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import to Vercel
3. Set environment variables:
   - `TELEGRAM_BOT_TOKEN` - For contact notifications
   - `TELEGRAM_CHAT_ID` - Chat to receive notifications
   - `OPENAI_API_KEY` - Optional, for AI-enhanced explanations

### Manual

```bash
# Serve locally
npx serve .

# Or with Python
python -m http.server 8080
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `TELEGRAM_BOT_TOKEN` | No | Telegram bot token for notifications |
| `TELEGRAM_CHAT_ID` | No | Telegram chat ID for notifications |
| `OPENAI_API_KEY` | No | OpenAI API key for enhanced AI analysis |

## File Structure

```
KSTAR/
├── index.html          # Main landing page
├── styles.css          # All styles
├── script.js           # Frontend JavaScript
├── api/
│   ├── contact.js      # Contact form handler
│   └── calculate.js    # AI calculator API
├── package.json
├── vercel.json
└── README.md
```

## Customization

### Colors
Edit CSS variables in `styles.css`:
```css
:root {
    --primary: #00d4aa;
    --secondary: #0984e3;
    --bg-dark: #0a0f1a;
}
```

### Contact Info
Update in `index.html`:
- Email: `info@kstar-ess.com`
- Phone: `+1 (234) 567-890`

## License

All rights reserved.
