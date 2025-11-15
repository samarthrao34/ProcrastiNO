# 🎯 ProcrastiNO - Procrastination ko sidha NO! 💪

A web-based application designed to help students overcome procrastination by combining task management, focus timers, and gamification techniques.

![ProcrastiNO Banner](https://img.shields.io/badge/ProcrastiNO-Beat%20Procrastination-6366f1?style=for-the-badge)

## 🌟 Features

### ✅ Task Management
- Add, complete, and delete tasks
- Organize tasks by subject (Mathematics, Physics, Chemistry, Biology, Computer Science, English, History, Economics)
- Filter tasks (All, Active, Completed)
- Task descriptions and metadata

### ⏰ Focus Timer (Pomodoro)
- 25-minute Pomodoro timer with visual progress
- Customizable durations (5, 15, 25, 45 minutes)
- Audio alert on completion
- Start, pause, and reset controls

### 🎮 Gamification System
- **Points System**: Earn 10 points per completed task
- **Streaks**: Maintain daily activity streaks
- **Statistics Dashboard**: Track total points, current streak, and completed tasks
- **Longest Streak Record**: Beat your personal best

### 📚 Study Resources
- Subject-wise curated study materials
- Links to Khan Academy, MIT OpenCourseWare, and more
- Quick access to learning resources based on your subjects

### 💾 Data Persistence
- SQLite database for reliable data storage
- Automatic saving of tasks, points, and streaks
- No data loss on browser refresh

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Python Flask
- **Database**: SQLite
- **Styling**: Custom CSS with gradient design
- **Font**: Google Fonts (Poppins)

## 📋 Prerequisites

- Python 3.8 or higher
- pip (Python package manager)

## 🚀 Installation & Setup

### 1. Clone or Download the Project

```bash
cd ProcastiNO
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Run the Application

```bash
python app.py
```

### 4. Access the Application

Open your browser and navigate to:
```
http://localhost:5000
```

## 📁 Project Structure

```
ProcastiNO/
├── app.py                  # Flask backend with API routes
├── requirements.txt        # Python dependencies
├── resources.json         # Study resources database
├── procrastino.db        # SQLite database (auto-created)
├── templates/
│   └── index.html        # Main HTML template
└── static/
    ├── style.css         # CSS styling
    └── script.js         # Frontend JavaScript logic
```

## 🎯 How to Use

### Adding Tasks
1. Enter task title in the input field
2. Optionally select a subject
3. Add a description if needed
4. Click "➕ Add Task"

### Using the Focus Timer
1. Select duration from dropdown (default: 25 minutes)
2. Click "Start" to begin the timer
3. Focus on your task until the timer completes
4. Take a break when the alert sounds!

### Earning Points & Streaks
- Complete tasks to earn 10 points each
- Complete tasks on consecutive days to build streaks
- Track your progress in the header statistics

### Getting Study Resources
1. Select a subject from the dropdown
2. Click "Get Resources"
3. Access curated study materials for that subject

## 🔧 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | Get all tasks |
| POST | `/api/tasks` | Create a new task |
| PUT | `/api/tasks/<id>` | Update task (mark complete) |
| DELETE | `/api/tasks/<id>` | Delete a task |
| GET | `/api/stats` | Get user statistics |
| GET | `/api/resources` | Get study resources |
| POST | `/api/reset-stats` | Reset statistics (testing) |

## 🎨 Features in Detail

### Task Management Module
- **CRUD Operations**: Full create, read, update, delete functionality
- **Subject Categorization**: 8 predefined subjects
- **Filtering**: View all, active, or completed tasks
- **Timestamps**: Track creation and completion dates

### Focus Timer Module
- **Pomodoro Technique**: Default 25-minute focus sessions
- **Visual Progress**: Circular progress indicator
- **Flexible Durations**: 5, 15, 25, or 45-minute sessions
- **Audio Alerts**: Sound notification on completion

### Gamification Module
- **Points System**: 10 points per completed task
- **Streak Tracking**: Daily activity streaks
- **Statistics Dashboard**: Real-time progress updates
- **Motivation System**: Visual feedback and celebrations

### Resource Suggestion Module
- **Subject-Based**: Resources mapped to 8 subjects
- **Quality Sources**: Khan Academy, MIT OCW, and more
- **Easy Access**: Direct links to study materials
- **Categorized**: Videos, courses, practice, and reference

### Database Module
- **SQLite**: Lightweight, serverless database
- **Two Tables**: Tasks and user statistics
- **Auto-initialization**: Database created on first run
- **Persistent Storage**: Data survives server restarts

## 🌐 Deployment Options

### Local Development
```bash
python app.py
```
Access at `http://localhost:5000`

### Production Deployment
The app can be deployed on:
- **Render** (recommended for free hosting)
- **Heroku**
- **PythonAnywhere**
- **AWS/Azure/GCP**

For deployment, ensure:
1. Set `debug=False` in `app.py`
2. Configure environment variables
3. Use production WSGI server (gunicorn/waitress)

## 🤝 Contributing

This is a student project designed to help overcome procrastination. Feel free to:
- Report bugs
- Suggest features
- Submit pull requests
- Share your success stories!

## 📝 License

This project is open source and available for educational purposes.

## 🎓 Objectives Achieved

✅ Reduce procrastination by breaking tasks into manageable goals  
✅ Provide a simple web platform for task tracking  
✅ Include a focus timer (Pomodoro technique)  
✅ Introduce gamification (points, streaks) for motivation  
✅ Help students by providing quick study resources  

## 💡 Tips for Success

1. **Start Small**: Add 3-5 tasks to begin
2. **Use Pomodoro**: Focus for 25 minutes, then break
3. **Build Streaks**: Complete at least one task daily
4. **Subject Organization**: Categorize tasks for better planning
5. **Use Resources**: Check study materials when stuck

## 🐛 Troubleshooting

**Database not found?**
- The database is auto-created on first run

**Tasks not saving?**
- Check if Flask server is running
- Verify console for errors

**Timer not working?**
- Ensure JavaScript is enabled in browser
- Check browser console for errors

## 📧 Support

For issues or questions, please check:
1. This README file
2. Console logs (F12 in browser)
3. Flask server output

---

**Remember**: Procrastination ko sidha NO! 🚀

Made with ❤️ for students who want to succeed!
