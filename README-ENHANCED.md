# 🎯 ProcrastiNO - Enhanced Edition
## Procrastination ko sidha NO! 💪

A comprehensive web-based application designed to help students overcome procrastination by combining task management, focus timers, gamification, and analytics.

![Version](https://img.shields.io/badge/version-2.0-blue)
![Features](https://img.shields.io/badge/features-40+-green)

## 🆕 What's New in Version 2.0

### ✨ Major Enhancements

#### Task Management 2.0
- ✅ **Task Editing** - Edit any task field after creation
- 🎯 **Priority Levels** - Low, Medium, High priority with color coding
- 💎 **Difficulty Levels** - Easy (5pts), Medium (10pts), Hard (20pts)
- 📅 **Due Dates** - Set deadlines with overdue highlighting
- 🏷️ **Tags** - Add custom tags to organize tasks
- 🔍 **Search** - Find tasks by title, description, subject, or tags
- ⚡ **Sorting** - Sort by date, priority, due date, or subject
- 📋 **Bulk Actions** - Select and complete/delete multiple tasks at once

#### Timer Enhancements
- 🔄 **Auto-Break Mode** - Automatically start break timers
- 🔔 **Browser Notifications** - Get notified when timers complete
- 🔊 **Sound Toggle** - Enable/disable alert sounds
- 📊 **Timer History** - Track all completed Pomodoro sessions
- ⏱️ **Multiple Durations** - 5, 15, 25, or 45-minute sessions

#### Gamification System
- 🏆 **11 Achievements** - Unlock badges for milestones
  - First Step, Getting Started, Productive, Task Master
  - 3-Day/Week/Month Streaks
  - Point Collector, Point Master
  - Focused, Deep Worker
- 📈 **Enhanced Stats** - Track Pomodoros completed
- 💯 **Variable Points** - Earn more for harder tasks

#### Analytics Dashboard
- 📊 **4 Interactive Charts** (Chart.js)
  - Tasks completed over time
  - Tasks by subject distribution
  - Tasks by priority breakdown
  - Focus time tracking
- 📉 **7-Day Insights** - View your productivity trends

#### UI/UX Improvements
- 🌙 **Dark Mode** - Easy on the eyes at night
- 🎨 **Enhanced Design** - Modernmodals and animations
- 📱 **Fully Responsive** - Works on all devices
- 🚀 **Better Performance** - Optimized rendering
- ♿ **Accessibility** - Improved keyboard navigation

#### Data Management
- 💾 **Export Data** - Download all data as JSON
- 🗄️ **Enhanced Database** - More tables for better organization
- 🔄 **Auto-Save** - Never lose your progress

## 📋 Complete Feature List

### Task Management
- [x] Add, edit, and delete tasks
- [x] Mark tasks complete/incomplete
- [x] Subject categorization (8 subjects)
- [x] Priority levels (Low, Medium, High)
- [x] Difficulty levels (Easy, Medium, Hard)
- [x] Due dates with overdue warnings
- [x] Custom tags
- [x] Task descriptions
- [x] Search functionality
- [x] Multiple sort options
- [x] Bulk complete
- [x] Bulk delete
- [x] Filter by status

### Focus Timer
- [x] Pomodoro technique (25 min default)
- [x] Custom durations (5, 15, 25, 45 min)
- [x] Visual circular progress
- [x] Start, pause, reset controls
- [x] Auto-break mode
- [x] Browser notifications
- [x] Sound alerts (toggleable)
- [x] Timer history tracking

### Gamification
- [x] Points system (5-20 pts per task)
- [x] Daily activity streaks
- [x] Longest streak tracking
- [x] 11 unlockable achievements
- [x] Achievement notifications
- [x] Pomodoro counter
- [x] Total focus time tracking

### Analytics
- [x] Tasks completion chart
- [x] Subject distribution chart
- [x] Priority breakdown chart
- [x] Focus time chart
- [x] 7-day historical data

### Study Resources
- [x] 8 subjects covered
- [x] Curated resource links
- [x] Khan Academy, MIT OCW, etc.
- [x] Quick access by subject

### UI/UX
- [x] Dark mode toggle
- [x] Responsive design
- [x] Modal dialogs
- [x] Smooth animations
- [x] Color-coded priorities
- [x] Emoji indicators
- [x] Toast notifications

### Data
- [x] SQLite database
- [x] 4 database tables
- [x] Export to JSON
- [x] Persistent storage
- [x] Auto-initialization

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3 (Custom), JavaScript (ES6+)
- **Backend**: Python Flask
- **Database**: SQLite
- **Charts**: Chart.js 4.4.0
- **Font**: Google Fonts (Poppins)

## 🚀 Installation & Setup

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Run the Application

```bash
python app.py
```

### 3. Access the App

Open your browser to: **http://localhost:5000**

**Note**: The enhanced version uses new file names. To use it, update `app.py`:

```python
# In app.py, update the route:
@app.route('/')
def index():
    return render_template('index-enhanced.html')
```

Or rename files:
```bash
# In templates folder
mv index-enhanced.html index.html

# In static folder
mv style-enhanced.css style.css
mv script-enhanced.js script.js
```

## 📁 Project Structure

```
ProcastiNO/
├── app.py                          # Enhanced Flask backend
├── requirements.txt                # Dependencies
├── resources.json                  # Study resources
├── procrastino.db                  # SQLite database
├── templates/
│   ├── index.html                  # Original template
│   └── index-enhanced.html         # New enhanced template ⭐
└── static/
    ├── style.css                   # Original styles
    ├── style-enhanced.css          # New enhanced styles ⭐
    ├── script.js                   # Original JavaScript
    └── script-enhanced.js          # New enhanced JavaScript ⭐
```

## 📊 Database Schema

### Tables

1. **tasks** - Task information
   - id, title, subject, description
   - priority, difficulty, due_date, tags
   - completed, created_at, completed_at

2. **user_stats** - User statistics
   - total_points, current_streak, longest_streak
   - last_activity_date, total_pomodoros, total_focus_time

3. **achievements** - Achievement data
   - name, description, icon
   - unlocked, unlocked_at

4. **timer_history** - Pomodoro history
   - duration, completed, created_at

## 🎮 How to Use New Features

### Dark Mode
Click the "🌙 Dark Mode" button in the header to toggle between light and dark themes.

### Task Priority & Difficulty
When adding a task:
1. Select priority (affects organization)
2. Select difficulty (affects points earned)
3. Set due date (optional)
4. Add tags separated by commas

### Editing Tasks
Click the "✏️" button on any task to edit all fields.

### Search & Sort
- Use the search box to find tasks
- Select sort option: Newest, Oldest, Priority, Due Date, Subject

### Bulk Operations
1. Click "Select Multiple"
2. Check tasks you want to act on
3. Click "Complete Selected" or "Delete Selected"

### Achievements
Click "🏆 Achievements" to see all badges and unlock progress.

### Analytics
Click "📊 Analytics" to view:
- Your productivity trends
- Subject distribution
- Priority breakdown
- Focus time over 7 days

### Timer Options
- ✓ **Auto break** - Automatically start 5-min break after session
- ✓ **Browser notifications** - Get desktop notifications
- ✓ **Sound alerts** - Toggle completion sound

### Export Data
Click "📥 Export" to download all your data as JSON for backup.

## 🎯 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | Get all tasks |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/<id>` | Update/edit task |
| DELETE | `/api/tasks/<id>` | Delete task |
| POST | `/api/bulk-complete` | Complete multiple tasks |
| POST | `/api/bulk-delete` | Delete multiple tasks |
| GET | `/api/stats` | Get user stats |
| GET | `/api/achievements` | Get achievements |
| POST | `/api/timer-history` | Save timer session |
| GET | `/api/timer-history` | Get timer history |
| GET | `/api/analytics` | Get analytics data |
| GET | `/api/resources` | Get study resources |
| GET | `/api/export` | Export all data |

## 🎨 Customization

### Colors
Edit CSS variables in `style-enhanced.css`:
```css
:root {
    --primary-color: #6366f1;
    --success-color: #10b981;
    --danger-color: #ef4444;
    /* etc. */
}
```

### Achievements
Add more achievements in `app.py`:
```python
achievements = [
    ('Your Achievement', 'Description', '🏅', 0, None),
    # Add more...
]
```

## 🐛 Troubleshooting

**Database errors?**
- Delete `procrastino.db` and restart - it will auto-recreate

**Charts not showing?**
- Check internet connection (Chart.js CDN)
- Check browser console for errors

**Notifications not working?**
- Enable notifications when browser prompts
- Check browser notification settings

## 📱 Browser Support

- ✅ Chrome/Edge (Recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Opera

## 🔮 Future Enhancements

- [ ] User authentication & profiles
- [ ] Cloud sync across devices
- [ ] Mobile app (PWA)
- [ ] Calendar integration
- [ ] Study groups & collaboration
- [ ] AI task suggestions
- [ ] More achievement categories
- [ ] Customizable themes
- [ ] Import data functionality
- [ ] Weekly/monthly reports

## 📄 License

Open source for educational purposes.

## 🙏 Acknowledgments

- Chart.js for beautiful charts
- Google Fonts for Poppins font
- All the students fighting procrastination!

## 💪 Stay Motivated!

Remember: **Procrastination ko sidha NO!**

Every task completed is a step toward your goals. Keep building those streaks! 🔥

---

**Made with ❤️ for students who refuse to procrastinate!**

*Version 2.0 - Enhanced Edition*
