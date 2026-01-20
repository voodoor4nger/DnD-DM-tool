# 🎲 Ultimate D&D 5E DM Tool

A comprehensive, all-in-one web-based toolkit for Dungeon Masters running D&D 5th Edition games. No installation required – just open in your browser and start running your session!

![D&D 5E](https://img.shields.io/badge/D%26D-5th%20Edition-red)
![License](https://img.shields.io/badge/license-MIT-green)
![No Dependencies](https://img.shields.io/badge/dependencies-none-blue)

## ✨ Features

### ⚔️ Combat Tracker
- **Initiative tracking** with automatic sorting
- **HP management** for all combatants
- **AC display** for quick reference
- **Turn indicator** highlighting the active combatant
- Add players and monsters on the fly

### 👥 Party Manager
- Track all player characters with full stat blocks
- **D&D Beyond character sheet import** – upload screenshots and auto-extract stats using AI
- HP tracking with visual health indicators
- Condition management (poisoned, stunned, etc.)
- Short rest and long rest functionality
- Quick add to combat tracker
- Detailed character view with abilities, weapons, spells, and features

### 🧙 NPC Generator & Tracker
- **Quick random NPC generation** with:
  - Name, race, and occupation
  - Personality traits and quirks
  - Appearance descriptions
  - Hidden secrets and motivations
- **AI-powered detailed NPC generation** (requires Groq API key)
- Save NPCs to tracker for future reference
- Filter by relationship status (friendly, neutral, hostile, etc.)
- Search functionality
- Track notes and interaction history

### 🎲 Dice Roller
- Standard dice: d4, d6, d8, d10, d12, d20, d100
- **Advantage rolls** (rolls 2d20, takes higher)
- **Custom dice notation** (e.g., `2d6+3`, `4d8-2`)
- Large, easy-to-read results

### 👹 Monster Reference
- Built-in monster database with common creatures
- Search by name
- Filter by Challenge Rating (CR)
- Full stat blocks including:
  - AC, HP, and ability scores
  - Attack information
  - Special abilities
- One-click add to combat tracker with auto-rolled initiative

### 📖 Rules Reference
Comprehensive quick-reference for:

**Spells**
- Searchable spell database
- Filter by level and school
- Full spell details (casting time, range, duration, description)

**Combat Actions**
- All standard actions (Attack, Dash, Dodge, Help, Hide, etc.)
- Bonus actions and reactions
- Special attacks (Grapple, Shove, Two-Weapon Fighting)

**Movement Rules**
- Difficult terrain
- Jumping, climbing, swimming
- Mounting and dismounting

**Weapon Properties**
- All properties explained (Finesse, Heavy, Reach, etc.)

**Cover & Visibility**
- Half, three-quarters, and full cover
- Obscurement rules

**Conditions**
- All 15 conditions with full effects
- Exhaustion levels

### 🏗️ Encounter Builder
- Set party size and level
- Calculate XP thresholds (Easy, Medium, Hard, Deadly)
- Add monsters by CR
- Automatic XP totaling with multipliers

### 🤖 AI Storytelling Assistant
Powered by **Groq API** (free tier available):
- **Quick generators** for:
  - NPCs
  - Quest hooks
  - Locations
  - Mysteries
  - Combat encounters
  - Traps
- **Custom prompts** – ask the AI anything!
- Multiple model options (Llama 3.3 70B, Llama 4 Scout, etc.)

### 🛠️ DM Tools
- **Name Generator** – Human, Elf, Dwarf, and Tavern names
- **Treasure Generator** – Random loot by CR
- **Weather Generator** – Random conditions and temperature
- **Session Timer** – Track how long you've been playing

### 📝 Session Notes
- Built-in notepad
- Save notes to file
- Persistent during session

---

## 🚀 Getting Started

### **IMPORTANT: This tool now requires a local web server to run**

Due to the new data architecture using external JSON files, you must run the tool through a local web server instead of opening the HTML file directly.

### Easiest Method: Double-click the Server Script
1. Double-click `start_server.command` (Mac)
2. A terminal window will open with the server running
3. Open your browser to: **http://localhost:8000/main.html**
4. Start DMing!
5. Press Ctrl+C in the terminal to stop the server when done

### Alternative: Manual Server Setup
```bash
# Using Python (works on Mac/Linux/Windows)
cd "/Users/r2415084/Documents/DnD Tool"
python3 -m http.server 8000

# Then open http://localhost:8000/main.html in your browser
```

### Why a Server is Needed
The tool now loads game data (spells, conditions, features, weapons) from external JSON files for better organization and maintainability. Browsers block loading local JSON files when opening HTML files directly (file:// protocol) for security reasons. Running a local web server bypasses this restriction.

---

## 🤖 Setting Up AI Features

The AI Assistant and AI-powered NPC generation require a **Groq API key** (free):

1. Go to [console.groq.com](https://console.groq.com)
2. Create a free account
3. Generate an API key
4. Paste it in the **AI Assistant** tab
5. Click "Test Connection" to verify

Your API key is saved locally in your browser and never sent anywhere except Groq's servers.

### Character Sheet Import

To import D&D Beyond character sheets:
1. Set up your Groq API key (above)
2. Go to **Party Manager** tab
3. Take screenshots of your D&D Beyond character sheet pages
4. Upload them (you can select multiple at once)
5. The AI will extract stats automatically
6. Review and click "Add Character"

---

## 📁 Project Structure

```
dnd-dm-tool/
├── main.html              # Main application file
├── start_server.command   # Easy server launcher (Mac)
├── recover_key.html       # Groq API key recovery tool
├── data/                  # Game data (loaded dynamically)
│   ├── spells.json       # 110+ D&D 5E spells
│   ├── conditions.json   # 15 conditions
│   ├── features.json     # Class features & feats
│   ├── actions.json      # Weapons & combat actions
│   └── tools.json        # 44 tools & equipment (artisan's tools, kits, etc.)
├── README.md             # This file
└── .gitignore            # Git ignore rules
```

No build process, no npm install required. Just pure HTML, CSS, JavaScript, and JSON data files.

---

## 🎨 Screenshots

*Coming soon!*

---

## 💡 Tips for DMs

1. **Before the session**: Add your party members and any key NPCs
2. **Combat**: Use the Monster Reference to quickly add enemies to the tracker
3. **Improvising**: The AI Assistant is great for on-the-fly content
4. **Rules disputes**: Check the Rules Reference instead of flipping through books
5. **Session timer**: Great for tracking time-sensitive events or breaks

---

## 🛣️ Roadmap

- [ ] Persistent data storage (localStorage)
- [ ] Import/export party and NPC data
- [ ] More monsters in the database
- [ ] Expanded spell list
- [ ] Dark/light theme toggle
- [ ] Mobile-optimized layout
- [ ] Dice roll history
- [ ] Sound effects for dice rolls

---

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **Wizards of the Coast** for D&D 5th Edition
- **D&D Beyond** for character sheet format inspiration
- **Groq** for providing free AI API access
- The D&D community for endless inspiration

---

## ⚠️ Disclaimer

This tool is unofficial Fan Content permitted under the Fan Content Policy. Not approved/endorsed by Wizards of the Coast. Portions of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC.

---

**Happy DMing! 🐉**