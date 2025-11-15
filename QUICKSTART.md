# ProcrastiNO - Quick Start Guide

## Installation

1. Install Python dependencies:
```bash
pip install -r requirements.txt
```

2. Run the application:
```bash
python app.py
```

3. Open your browser and go to:
```
http://localhost:5000
```

## Features

- ✅ **Task Management**: Add, complete, and delete tasks
- ⏰ **Focus Timer**: 25-minute Pomodoro timer
- 🎮 **Gamification**: Earn points and maintain streaks
- 📚 **Study Resources**: Subject-wise learning materials
- 💾 **SQLite Database**: Persistent data storage

## Usage

1. **Add a Task**: Enter title, select subject (optional), and add description
2. **Start Timer**: Click "Start" for a 25-minute focus session
3. **Complete Tasks**: Check the checkbox to mark complete and earn points
4. **Get Resources**: Select subject and click "Get Resources" for study materials

## API Endpoints

- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/<id>` - Update task
- `DELETE /api/tasks/<id>` - Delete task
- `GET /api/stats` - Get user statistics
- `GET /api/resources` - Get study resources

## Technology Stack

- **Frontend**: HTML, CSS, JavaScript
- **Backend**: Python Flask
- **Database**: SQLite
- **Resources**: JSON

---

**Procrastination ko sidha NO! 💪**
