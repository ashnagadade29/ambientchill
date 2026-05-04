# 🎵 AmbientChill v2 — Full Setup Guide
Ambient soundscape player with PostgreSQL + Auth + GitHub

---

## 📁 Project Structure

```
ambientchill/
├── .env.example           ← copy to .env and fill in
├── index.html
├── package.json
├── vite.config.js
│
├── public/
│   ├── images/scenes/     ← DROP SCENE IMAGES HERE  (<id>.jpg)
│   └── audio/scenes/      ← DROP AUDIO FILES HERE   (<id>.mp3)
│
├── src/
│   ├── main.js            ← app entry (auth gate + carousel)
│   ├── pages/
│   │   └── AuthPage.js    ← glass login/register page
│   ├── components/
│   │   ├── Carousel.js    ← 3D rotating carousel
│   │   ├── PlayerBar.js   ← sticky bottom player
│   │   └── UserMenu.js    ← header avatar + dropdown
│   ├── utils/
│   │   ├── auth.js        ← JWT helpers + API calls
│   │   └── audioManager.js← Howler.js crossfade engine
│   └── styles/
│       ├── main.css
│       ├── auth.css       ← glassmorphism login panel
│       └── usermenu.css
│
└── server/
    ├── index.js           ← Express server
    ├── db/
    │   ├── pool.js        ← pg connection pool
    │   └── init.js        ← creates tables (run once)
    ├── middleware/
    │   └── auth.js        ← JWT middleware
    └── routes/
        ├── auth.js        ← /api/auth/*
        └── user.js        ← /api/user/*
```

---

## 🖥 PART 1 — First-time machine setup

### Install Node.js
Download from https://nodejs.org — pick the **LTS** version (green button).
After installing, verify:
```bash
node -v    # should print v18.x or higher
npm -v     # should print 9.x or higher
```

### Install VS Code
Download from https://code.visualstudio.com

### Install PostgreSQL
**macOS:**
```bash
# Install Homebrew first if you don't have it: https://brew.sh
brew install postgresql@16
brew services start postgresql@16
```

**Windows:**
Download the installer from https://www.postgresql.org/download/windows/
Run it, choose a password for the `postgres` user (remember this!).

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

### Create the database
```bash
# Open the PostgreSQL shell
psql -U postgres

# Inside psql, run:
CREATE DATABASE ambientchill;
\q
```

---

## ⚡ PART 2 — Project setup

### Step 1 — Unzip and open
Unzip the project folder. Then:
```bash
cd ambientchill
code .       # opens VS Code in this folder
```

### Step 2 — Create your .env file
In VS Code, copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Then edit `.env` and fill in:
```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/ambientchill
JWT_SECRET=paste_a_long_random_string_here
```

To generate a secure JWT secret, run this in your terminal:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```
Copy the output and paste it as JWT_SECRET.

### Step 3 — Install dependencies
```bash
npm install
```

### Step 4 — Initialize the database
This creates all tables (users, favorites, play_history):
```bash
npm run db:init
```
You should see: `✅ Database ready — all tables created.`

### Step 5 — Generate image placeholders (optional)
Creates colored SVG placeholders so the UI looks fine before real images:
```bash
node scripts/generate-placeholders.js
```

### Step 6 — Start the app
```bash
npm run dev
```
This starts two servers:
- Frontend (Vite): http://localhost:5173  ← open this in your browser
- Backend (Express): http://localhost:3001

---

## 🖼 PART 3 — Adding images & audio

### Images
Put them in: `public/images/scenes/`
Name them exactly: `rainy-cafe.jpg`, `midnight-forest.jpg`, etc.

**Where to get free images:**
- Unsplash.com — best quality, free commercial use
- Pexels.com — great variety
- Pixabay.com — wide selection

Recommended size: 1920×1080 or 1080×1440 portrait, JPEG format.

### Audio
Put them in: `public/audio/scenes/`
Name them exactly: `rainy-cafe.mp3`, `midnight-forest.mp3`, etc.

**Where to get free audio:**
- Freesound.org — huge Creative Commons library
- Pixabay.com/music — free commercial use
- ZapSplat.com — free with account
- sound-effects.bbcrewind.co.uk — BBC Sound Effects archive

Use MP3 at 128–192kbps. Files should be 3+ minutes (they loop automatically).

### Adding a new scene
1. Add image: `public/images/scenes/my-scene.jpg`
2. Add audio: `public/audio/scenes/my-scene.mp3`
3. Add an entry in `server/index.js` in the `scenes` array:
```js
{
  id: 'my-scene',
  name: 'My Scene',
  tags: ['cozy', 'nature'],
  color: '#c05070',
  description: 'Short atmospheric description'
}
```

---

## 🐙 PART 4 — Push to GitHub

### First time: create a GitHub account
Go to https://github.com and sign up (free).

### Install Git (if not already installed)
**macOS:** Git comes with Xcode Command Line Tools:
```bash
xcode-select --install
```
**Windows:** Download from https://git-scm.com/download/win
**Ubuntu:** `sudo apt install git`

Verify:
```bash
git --version
```

### Configure Git (one-time)
```bash
git config --global user.name "Your Name"
git config --global user.email "your@email.com"
```

### Create a new repo on GitHub
1. Go to https://github.com/new
2. Repository name: `ambientchill`
3. Set to **Private** (recommended — keeps your .env away)
4. Do NOT add README/gitignore (we have them already)
5. Click **Create repository**

### Push your project
In your terminal inside the ambientchill folder:
```bash
# Initialize git
git init

# Stage all files (note: .env is already in .gitignore so it won't be pushed)
git add .

# First commit
git commit -m "Initial commit: AmbientChill v2 with auth + PostgreSQL"

# Link to your GitHub repo (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/ambientchill.git

# Push
git branch -M main
git push -u origin main
```

GitHub will ask for your username and password.
**Note:** GitHub no longer accepts plain passwords. You need a Personal Access Token:
1. GitHub → Settings → Developer Settings → Personal Access Tokens → Tokens (classic)
2. Generate new token → check `repo` scope → copy the token
3. Use the token as your "password" when prompted

### Pushing future changes
After you make changes:
```bash
git add .
git commit -m "describe what you changed"
git push
```

### Cloning on another machine
```bash
git clone https://github.com/YOUR_USERNAME/ambientchill.git
cd ambientchill
npm install
cp .env.example .env     # fill in your DB + JWT values
npm run db:init
npm run dev
```

---

## 🌐 PART 5 — Deploy to production (optional)

### Option A: Render.com (easiest, free tier)
1. Push code to GitHub (done above)
2. Go to https://render.com → New → Web Service
3. Connect your GitHub repo
4. Build command: `npm install && npm run build`
5. Start command: `node server/index.js`
6. Add environment variables (same as your .env)
7. Add a PostgreSQL database: Render → New → PostgreSQL (free tier)
8. Copy the Internal Database URL into DATABASE_URL env var

### Option B: Railway.app
1. Connect GitHub repo
2. Add PostgreSQL plugin
3. Set environment variables
4. Deploy automatically on push

---

## ❓ Troubleshooting

| Problem | Fix |
|---------|-----|
| `DATABASE_URL not set` | Check your .env file exists and has the right value |
| `connection refused` | PostgreSQL isn't running — start it with `brew services start postgresql@16` (mac) |
| `role "postgres" does not exist` | Run `createuser -s postgres` |
| Auth not working | Make sure JWT_SECRET is set in .env |
| Images not showing | Filename must exactly match scene id (e.g. rainy-cafe.jpg) |
| Audio not playing | Browser needs a user click first. Check file path and format. |
| Port already in use | Change PORT in .env or kill the process using that port |

---

Happy building! 🎵
