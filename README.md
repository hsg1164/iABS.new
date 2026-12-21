<p align="center">
  <img src="https://raw.githubusercontent.com/hsg1164/iABS.new/main/public/channels4_banner.jpg" alt="iABS Stream Hub Banner" width="100%" style="border-radius: 20px; box-shadow: 0 20px 60px rgba(0,0,0,0.5);" />
</p>

<h1 align="center">🎮 iABS Stream Hub</h1>

<p align="center">
  <strong>— منصة iABS الشاملة للبث المباشر والتفاعل والمجتمع —</strong>
  <br>
  <em>The Ultimate Streaming Command Center for iABS • Kick • MT RP • Community</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 6" />
  <img src="https://img.shields.io/badge/Supabase-FF2D2D?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/DeepSeek-AI-4F46E5?style=for-the-badge&logo=deepseek&logoColor=white" alt="DeepSeek AI" />
  <img src="https://img.shields.io/badge/Vercel-Edge-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel Edge" />
  <img src="https://img.shields.io/badge/GitHub-Pages-222222?style=for-the-badge&logo=github&logoColor=white" alt="GitHub Pages" />
</p>

<p align="center">
  <a href="https://discord.com/users/1416151331965767810">💬 Discord</a> •
  <a href="https://x.com/Moh_HSG">🐦 X (Twitter)</a> •
  <a href="https://github.com/hsg1164/iABS.new">📦 GitHub</a> •
  <a href="https://iabs.stream">🌐 Live Site</a>
</p>

---

## ✨ المميزات — Features

<table>
<tr>
<td width="50%" valign="top">

### 📺 Live Streaming
- **Kick Embed** player with low-latency HLS.js
- Auto-reconnect on stream drop
- Dual-view: featured section + sidebar
- Cinema mode for immersive watching

### 🤖 AI Chat — أبو سعد
- **DeepSeek-powered** with Saudi dialect
- Custom Kick emotes rendering (`[emote:ID]`)
- Social link buttons (`[social:platform:count:url]`)
- **Botrix integration** for leaderboard queries
- 3-key fallback chain for reliability
- Chat logs saved to Supabase

### 📊 Live Social Stats
- Real-time follower counts (Kick, YouTube, TikTok, X, Snapchat, Instagram, Discord, WhatsApp)
- Animated stat cards with platform colors
- Automatic refresh every 60 seconds

</td>
<td width="50%" valign="top">

### 🏆 Botrix Leaderboard
- Top supporters ranked by watchtime
- Level, XP, and points per user
- Profile avatars from Kick API
- Sorted by leaderboard ranking

### 🎬 Media & Content
- **Highlight Clips** gallery (YouTube/TikTok)
- **Studio Section** — community submissions with approve/reject moderation
- **Media Library** — image/video/link assets

### 📋 Community Tools
- **📢 Announcement Bar** — scrolling ticker
- **📅 Stream Schedule** — weekly plan toggle
- **❓ FAQ Section** — expandable Q&A
- **💰 Sponsors & Promo Codes** — one-click copy
- **📊 Live Polls** — real-time voting

### 🔐 Admin Dashboard
- **Full RBAC** — admin/editor/viewer roles
- **SEO Settings** — title, description, keywords
- **Audit Logs** — full activity trail
- **AI Chat Logs** — view all conversations
- **Studio Review** — approve/reject submissions
- **Media Manager** — upload & organize assets

</td>
</tr>
</table>

---

## 🛠 Architecture — البنية التقنية

```mermaid
graph TD
    A[User Browser] --> B[GitHub Pages CDN]
    A --> C[Vercel Edge - api/kick.ts]
    C --> D[Kick.com API]
    C --> E[Botrix.live API]
    B --> F[Supabase REST]
    F --> G[(PostgreSQL)]
    A --> H[DeepSeek API]
    H --> I[AI Chat Responses]
    B --> J[Kick Emote CDN]
```

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 19 + TypeScript + Vite 6 | SPA with instant HMR |
| **Styling** | Tailwind CSS (utility-first) | Responsive, dark-theme UI |
| **State** | React hooks + Supabase realtime | Live data without polling |
| **Auth** | Supabase Auth + RBAC | Secure admin access |
| **API Proxy** | Vercel Edge Function | CORS-free fetching |
| **AI** | DeepSeek Chat API | Smart conversational agent |
| **Database** | Supabase PostgreSQL | All dynamic content |
| **Hosting** | GitHub Pages + Vercel | Static + serverless |

---

## 📁 Project Structure — هيكل المشروع

```
iABS.new/
├── api/                          # Vercel Edge Functions
│   └── kick.ts                   #   Universal API proxy
├── components/
│   ├── AdminDashboard.tsx         #   Full admin panel (10+ tabs)
│   ├── AIChat.tsx                 #   AI assistant with emotes
│   ├── BotrixLeaderboard.tsx      #   Top supporters table
│   ├── StatsSection.tsx           #   Live stats + leaderboard
│   ├── KICKsSection.tsx           #   Stream player embed
│   ├── StudioSection.tsx          #   Community submissions
│   ├── PublicWidgets.tsx          #   Schedule, FAQ, sponsors
│   ├── SocialMediaAdmin.tsx       #   Social count editor
│   └── ...                        #   Icons, utilities & more
├── public/                        # Static assets
│   ├── favicon.png                #   Site icon
│   ├── channels4_banner.jpg       #   YouTube banner
│   └── *.png                      #   Background images
├── App.tsx                        # Main app with routing
├── supabaseClient.ts              # Supabase singleton
├── vite.config.ts                 # Vite + dev proxy config
├── package.json                   # Dependencies & scripts
└── README.md                      # You are here 📍
```

---

## 🚀 Quick Start — التشغيل السريع

### Prerequisites
- **Node.js** 18+ (for Vite & Vercel Edge)
- **npm** 9+
- **Git**

### Installation

```bash
# Clone the repository
git clone https://github.com/hsg1164/iABS.new.git
cd iABS.new

# Install dependencies
npm install

# Start development server (port 3000)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Deploy to Vercel

Import `hsg1164/iABS.new` in Vercel. The checked-in `vercel.json` selects Vite, runs `npm run build`, serves `dist`, and enables SPA deep links. Before deploying, add these variables under **Project Settings → Environment Variables**:

| Variable | Scope | Purpose |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Public | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Public | Supabase publishable key |
| `SUPABASE_URL` | Server (optional) | Same Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | Server (optional) | Same publishable key |
| `SUPABASE_SECRET_KEY` | Secret | Server-only key. Never expose it to the browser or prefix it with `VITE_` |
| `SUPABASE_JWKS_URL` | Server (optional) | Auth JWKS URL: `<project-url>/auth/v1/.well-known/jwks.json` |
| `GROQ_API_KEY_1` | Secret | AI chat server key |
| `GROQ_API_KEY_2`, `GROQ_API_KEY_3` | Secret, optional | AI chat fallback keys |

Do not add private API keys with a `VITE_` prefix; Vite publishes those values to the browser. Copy `.env.example` to `.env` for local setup. The legacy PHP admin endpoints are retained under `legacy-php-admin/`; they depend on a local database and are not deployed as Vercel functions.

### Deploy to GitHub Pages

```bash
# One command — builds + deploys
npm run deploy
```

---

## 🔧 Configuration — الإعدادات

### Supabase
Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env` locally or in the Vercel project settings.

For a new Supabase project, run `database/FULL_SETUP_NEW_PROJECT.sql` once in the SQL Editor. It creates the main site tables, the visit counter (`increment_site_visits()`), and the 60-day wall tables/functions, and it is safe to run more than once. The 60-day pages under `public/60day/` keep their own database and are not changed by this file.

### DeepSeek API Keys
Set `GROQ_API_KEY_1` and optional fallback keys in the server environment. The chat sends requests through `/api/groq`; do not place API keys in client code.

### Social Links
Edit `App.tsx` — `createSocialLink()` function handles:
- Kick, X, Instagram, TikTok, YouTube
- Snapchat, Discord, WhatsApp

### Botrix Leaderboard
The endpoint is configured in `AIChat.tsx`:
```
https://botrix.live/api/public/leaderboard?platform=kick&user=iabs
```

---

## 🎯 Key Components Breakdown

### 🤖 AIChat (`components/AIChat.tsx`)
- **763 lines** of pure React + AI logic
- `renderFormattedText()` — parses `[emote:ID]`, `[social:NAME:COUNT:URL]`, bold/italic markdown
- `sendMessage()` — streaming DeepSeek response with 3-key fallback
- `SYSTEM_PROMPT` — fully customized Saudi personality with few-shot examples
- Logs every conversation to Supabase `ai_chat_logs`

### 📊 StatsSection (`components/StatsSection.tsx`)
- 4 animated stat cards (Kick, YouTube, TikTok, X)
- Live follower count from Supabase `social_links` table
- Renders `BotrixLeaderboard` inline under "Top Gifters"

### 🏆 BotrixLeaderboard (`components/BotrixLeaderboard.tsx`)
- Fetches via Vercel Edge proxy (`/api/kick?endpoint=...`)
- Displays rank, avatar, username, level, watchtime, XP, points
- Batches Kick avatar fetches (5 at a time)

### 🔐 AdminDashboard (`components/AdminDashboard.tsx`)
- 12-tab panel: Overview, Announcements, Sponsors, Clips, Studio Review, Schedule, FAQs, SEO, Admins, Audit, Media, AI Logs
- Supabase CRUD for every content type
- Cartoon-style UI with shadows and gradients

---

## 💾 Database Schema — هيكل قاعدة البيانات

| Table | Purpose |
|-------|---------|
| `social_links` | Platform URLs + follower counts |
| `announcements` | Scrolling ticker + toggles |
| `sponsors` | Brand promo codes |
| `highlight_clips` | Video gallery |
| `schedule` | Weekly stream plan |
| `faqs` | Q&A entries |
| `seo_settings` | Meta tags |
| `polls` | Live voting |
| `admin_users` | RBAC controls |
| `audit_logs` | Activity trail |
| `media_assets` | Image/video/link library |
| `studio_submissions` | Community content |
| `ai_chat_logs` | AI conversation history |
| `daily_views` | Visitor analytics |

---

## 📸 Screenshots — لقطات من الموقع

<p align="center">
  <em>(Coming soon — screenshots of the live site)</em>
</p>

---

## 🤝 Contributing — المساهمة

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing`)
5. Open a Pull Request

### Guidelines
- Follow the existing code style (inline Tailwind, functional components)
- Test with `npm run build` before submitting
- Keep the Saudi dialect in AI prompts authentic
- No Unicode emojis in AI responses — use Kick emotes instead

---

## 📬 Contact — التواصل

| Channel | Info |
|---------|------|
| 📧 **Business Email** | ABSX84@gmail.com |
| 📞 **Phone** | +966 550 348 751 |
| 💬 **Discord** | [Moh_HSG](https://discord.com/users/1416151331965767810) |
| 🐦 **X (Twitter)** | [@Moh_HSG](https://x.com/Moh_HSG) |
| 🎮 **Kick** | [iABS](https://kick.com/iABS) |

---

## 📜 License — الترخيص

```
© 2026 iABS Stream Hub. All Rights Reserved.
POWERED BY HSG
```

<p align="center">
  <a href="https://discord.com/users/1416151331965767810">
    <img src="https://img.shields.io/badge/💬_Join_Discord-5865F2?style=for-the-badge&logo=discord&logoColor=white" alt="Join Discord" />
  </a>
  <a href="https://x.com/Moh_HSG">
    <img src="https://img.shields.io/badge/🐦_Follow_on_X-000000?style=for-the-badge&logo=x&logoColor=white" alt="Follow on X" />
  </a>
  <a href="https://github.com/hsg1164/iABS.new">
    <img src="https://img.shields.io/badge/📦_GitHub_Repo-222222?style=for-the-badge&logo=github&logoColor=white" alt="GitHub" />
  </a>
</p>

<p align="center">
  <strong>POWERED BY HSG</strong>
</p>
