from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import sqlite3
from datetime import datetime, timedelta
import json
import os

app = Flask(__name__)
CORS(app)

DATABASE = 'procrastino.db'

def get_db():
    """Get database connection"""
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initialize database with tables"""
    conn = get_db()
    cursor = conn.cursor()
    
    # Tasks table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            subject TEXT,
            description TEXT,
            priority TEXT DEFAULT 'medium',
            difficulty TEXT DEFAULT 'medium',
            due_date DATE,
            tags TEXT,
            completed BOOLEAN DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            completed_at TIMESTAMP
        )
    ''')
    
    # User stats table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS user_stats (
            id INTEGER PRIMARY KEY,
            total_points INTEGER DEFAULT 0,
            current_streak INTEGER DEFAULT 0,
            longest_streak INTEGER DEFAULT 0,
            last_activity_date DATE,
            total_pomodoros INTEGER DEFAULT 0,
            total_focus_time INTEGER DEFAULT 0
        )
    ''')
    
    # Achievements table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS achievements (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            description TEXT,
            icon TEXT,
            unlocked BOOLEAN DEFAULT 0,
            unlocked_at TIMESTAMP
        )
    ''')
    
    # Timer history table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS timer_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            duration INTEGER NOT NULL,
            completed BOOLEAN DEFAULT 1,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Initialize user stats if not exists
    cursor.execute('SELECT COUNT(*) FROM user_stats')
    if cursor.fetchone()[0] == 0:
        cursor.execute('''
            INSERT INTO user_stats (id, total_points, current_streak, longest_streak, last_activity_date, total_pomodoros, total_focus_time)
            VALUES (1, 0, 0, 0, NULL, 0, 0)
        ''')
    
    # Initialize achievements if not exists
    cursor.execute('SELECT COUNT(*) FROM achievements')
    if cursor.fetchone()[0] == 0:
        achievements = [
            ('First Step', 'Complete your first task', '🎯', 0, None),
            ('Getting Started', 'Complete 5 tasks', '🌟', 0, None),
            ('Productive', 'Complete 25 tasks', '⭐', 0, None),
            ('Task Master', 'Complete 100 tasks', '🏆', 0, None),
            ('3-Day Streak', 'Maintain a 3-day streak', '🔥', 0, None),
            ('Week Warrior', 'Maintain a 7-day streak', '💪', 0, None),
            ('Month Champion', 'Maintain a 30-day streak', '👑', 0, None),
            ('Point Collector', 'Earn 100 points', '💎', 0, None),
            ('Point Master', 'Earn 500 points', '💰', 0, None),
            ('Focused', 'Complete 10 Pomodoros', '⏰', 0, None),
            ('Deep Worker', 'Complete 50 Pomodoros', '🧠', 0, None),
        ]
        cursor.executemany('''
            INSERT INTO achievements (name, description, icon, unlocked, unlocked_at)
            VALUES (?, ?, ?, ?, ?)
        ''', achievements)
    
    conn.commit()
    conn.close()

# Initialize database on startup
init_db()

@app.route('/')
def index():
    """Serve main page"""
    return render_template('index.html')

@app.route('/api/tasks', methods=['GET'])
def get_tasks():
    """Get all tasks"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM tasks ORDER BY created_at DESC')
    tasks = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return jsonify(tasks)

@app.route('/api/tasks', methods=['POST'])
def add_task():
    """Add a new task"""
    data = request.json
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute('''
        INSERT INTO tasks (title, subject, description, priority, difficulty, due_date, tags)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ''', (
        data['title'], 
        data.get('subject', ''), 
        data.get('description', ''),
        data.get('priority', 'medium'),
        data.get('difficulty', 'medium'),
        data.get('due_date'),
        data.get('tags', '')
    ))
    
    task_id = cursor.lastrowid
    conn.commit()
    
    # Get the created task
    cursor.execute('SELECT * FROM tasks WHERE id = ?', (task_id,))
    task = dict(cursor.fetchone())
    conn.close()
    
    return jsonify(task), 201

@app.route('/api/tasks/<int:task_id>', methods=['PUT'])
def update_task(task_id):
    """Update task (mark complete/incomplete or edit fields)"""
    data = request.json
    conn = get_db()
    cursor = conn.cursor()
    
    # Check if this is a completion toggle or full edit
    if 'completed' in data and len(data) == 1:
        completed = data.get('completed', False)
        completed_at = datetime.now().isoformat() if completed else None
        
        cursor.execute('''
            UPDATE tasks 
            SET completed = ?, completed_at = ?
            WHERE id = ?
        ''', (completed, completed_at, task_id))
        
        # If task completed, award points and update streak
        if completed:
            # Get task difficulty for points calculation
            cursor.execute('SELECT difficulty FROM tasks WHERE id = ?', (task_id,))
            task = cursor.fetchone()
            difficulty = task[0] if task else 'medium'
            points = {'easy': 5, 'medium': 10, 'hard': 20}.get(difficulty, 10)
            update_points_and_streak(cursor, points)
            check_and_unlock_achievements(cursor)
    else:
        # Full task edit
        cursor.execute('''
            UPDATE tasks 
            SET title = ?, subject = ?, description = ?, priority = ?, difficulty = ?, due_date = ?, tags = ?
            WHERE id = ?
        ''', (
            data.get('title'),
            data.get('subject', ''),
            data.get('description', ''),
            data.get('priority', 'medium'),
            data.get('difficulty', 'medium'),
            data.get('due_date'),
            data.get('tags', ''),
            task_id
        ))
    
    conn.commit()
    
    cursor.execute('SELECT * FROM tasks WHERE id = ?', (task_id,))
    task = dict(cursor.fetchone())
    conn.close()
    
    return jsonify(task)

@app.route('/api/tasks/<int:task_id>', methods=['DELETE'])
def delete_task(task_id):
    """Delete a task"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM tasks WHERE id = ?', (task_id,))
    conn.commit()
    conn.close()
    
    return jsonify({'message': 'Task deleted successfully'}), 200

@app.route('/api/stats', methods=['GET'])
def get_stats():
    """Get user statistics"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM user_stats WHERE id = 1')
    stats = dict(cursor.fetchone())
    
    # Get completed tasks count
    cursor.execute('SELECT COUNT(*) as count FROM tasks WHERE completed = 1')
    stats['completed_tasks'] = cursor.fetchone()[0]
    
    # Get total tasks count
    cursor.execute('SELECT COUNT(*) as count FROM tasks')
    stats['total_tasks'] = cursor.fetchone()[0]
    
    conn.close()
    return jsonify(stats)

def update_points_and_streak(cursor, points):
    """Update points and streak for user"""
    cursor.execute('SELECT * FROM user_stats WHERE id = 1')
    stats = dict(cursor.fetchone())
    
    today = datetime.now().date()
    last_activity = stats['last_activity_date']
    
    new_points = stats['total_points'] + points
    current_streak = stats['current_streak']
    longest_streak = stats['longest_streak']
    
    # Check streak logic
    if last_activity:
        last_date = datetime.strptime(last_activity, '%Y-%m-%d').date()
        days_diff = (today - last_date).days
        
        if days_diff == 0:
            # Same day activity
            pass
        elif days_diff == 1:
            # Consecutive day - increase streak
            current_streak += 1
            longest_streak = max(longest_streak, current_streak)
        else:
            # Streak broken
            current_streak = 1
    else:
        # First activity
        current_streak = 1
        longest_streak = 1
    
    cursor.execute('''
        UPDATE user_stats 
        SET total_points = ?, current_streak = ?, longest_streak = ?, last_activity_date = ?
        WHERE id = 1
    ''', (new_points, current_streak, longest_streak, today.isoformat()))

@app.route('/api/resources', methods=['GET'])
def get_resources():
    """Get study resources"""
    subject = request.args.get('subject', '').lower()
    
    try:
        with open('resources.json', 'r') as f:
            resources = json.load(f)
        
        if subject and subject in resources:
            return jsonify({subject: resources[subject]})
        return jsonify(resources)
    except FileNotFoundError:
        return jsonify({'error': 'Resources file not found'}), 404

@app.route('/api/achievements', methods=['GET'])
def get_achievements():
    """Get all achievements"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM achievements ORDER BY id')
    achievements = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return jsonify(achievements)

@app.route('/api/timer-history', methods=['POST'])
def add_timer_history():
    """Add timer completion to history"""
    data = request.json
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute('''
        INSERT INTO timer_history (duration, completed)
        VALUES (?, ?)
    ''', (data['duration'], data.get('completed', True)))
    
    # Update total pomodoros and focus time
    cursor.execute('''
        UPDATE user_stats 
        SET total_pomodoros = total_pomodoros + 1,
            total_focus_time = total_focus_time + ?
        WHERE id = 1
    ''', (data['duration'],))
    
    conn.commit()
    check_and_unlock_achievements(cursor)
    conn.close()
    
    return jsonify({'message': 'Timer history added'}), 201

@app.route('/api/timer-history', methods=['GET'])
def get_timer_history():
    """Get timer history for analytics"""
    days = request.args.get('days', 7, type=int)
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute('''
        SELECT DATE(created_at) as date, COUNT(*) as count, SUM(duration) as total_time
        FROM timer_history
        WHERE created_at >= datetime('now', '-' || ? || ' days')
        GROUP BY DATE(created_at)
        ORDER BY date
    ''', (days,))
    
    history = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return jsonify(history)

@app.route('/api/analytics', methods=['GET'])
def get_analytics():
    """Get analytics data"""
    conn = get_db()
    cursor = conn.cursor()
    
    # Tasks completed per day (last 7 days)
    cursor.execute('''
        SELECT DATE(completed_at) as date, COUNT(*) as count
        FROM tasks
        WHERE completed = 1 AND completed_at >= datetime('now', '-7 days')
        GROUP BY DATE(completed_at)
        ORDER BY date
    ''')
    tasks_per_day = [dict(row) for row in cursor.fetchall()]
    
    # Tasks by subject
    cursor.execute('''
        SELECT subject, COUNT(*) as count
        FROM tasks
        WHERE completed = 1 AND subject != ''
        GROUP BY subject
        ORDER BY count DESC
    ''')
    tasks_by_subject = [dict(row) for row in cursor.fetchall()]
    
    # Tasks by priority
    cursor.execute('''
        SELECT priority, COUNT(*) as count
        FROM tasks
        WHERE completed = 1
        GROUP BY priority
    ''')
    tasks_by_priority = [dict(row) for row in cursor.fetchall()]
    
    conn.close()
    return jsonify({
        'tasks_per_day': tasks_per_day,
        'tasks_by_subject': tasks_by_subject,
        'tasks_by_priority': tasks_by_priority
    })

@app.route('/api/export', methods=['GET'])
def export_data():
    """Export all data as JSON"""
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute('SELECT * FROM tasks')
    tasks = [dict(row) for row in cursor.fetchall()]
    
    cursor.execute('SELECT * FROM user_stats WHERE id = 1')
    stats = dict(cursor.fetchone())
    
    cursor.execute('SELECT * FROM achievements')
    achievements = [dict(row) for row in cursor.fetchall()]
    
    cursor.execute('SELECT * FROM timer_history')
    timer_history = [dict(row) for row in cursor.fetchall()]
    
    conn.close()
    
    return jsonify({
        'tasks': tasks,
        'stats': stats,
        'achievements': achievements,
        'timer_history': timer_history,
        'exported_at': datetime.now().isoformat()
    })

@app.route('/api/bulk-delete', methods=['POST'])
def bulk_delete_tasks():
    """Delete multiple tasks"""
    data = request.json
    task_ids = data.get('task_ids', [])
    
    if not task_ids:
        return jsonify({'error': 'No task IDs provided'}), 400
    
    conn = get_db()
    cursor = conn.cursor()
    
    placeholders = ','.join('?' * len(task_ids))
    cursor.execute(f'DELETE FROM tasks WHERE id IN ({placeholders})', task_ids)
    
    conn.commit()
    deleted_count = cursor.rowcount
    conn.close()
    
    return jsonify({'message': f'{deleted_count} tasks deleted'}), 200

@app.route('/api/bulk-complete', methods=['POST'])
def bulk_complete_tasks():
    """Mark multiple tasks as complete"""
    data = request.json
    task_ids = data.get('task_ids', [])
    
    if not task_ids:
        return jsonify({'error': 'No task IDs provided'}), 400
    
    conn = get_db()
    cursor = conn.cursor()
    
    completed_at = datetime.now().isoformat()
    placeholders = ','.join('?' * len(task_ids))
    
    cursor.execute(f'''
        UPDATE tasks 
        SET completed = 1, completed_at = ?
        WHERE id IN ({placeholders})
    ''', [completed_at] + task_ids)
    
    # Award points for each task
    points_per_task = 10
    total_points = len(task_ids) * points_per_task
    update_points_and_streak(cursor, total_points)
    check_and_unlock_achievements(cursor)
    
    conn.commit()
    conn.close()
    
    return jsonify({'message': f'{len(task_ids)} tasks completed'}), 200

def check_and_unlock_achievements(cursor):
    """Check and unlock achievements based on user progress"""
    # Get current stats
    cursor.execute('SELECT * FROM user_stats WHERE id = 1')
    stats = dict(cursor.fetchone())
    
    cursor.execute('SELECT COUNT(*) as count FROM tasks WHERE completed = 1')
    completed_tasks = cursor.fetchone()[0]
    
    achievements_to_check = [
        (1, completed_tasks >= 1),  # First Step
        (2, completed_tasks >= 5),  # Getting Started
        (3, completed_tasks >= 25), # Productive
        (4, completed_tasks >= 100), # Task Master
        (5, stats['current_streak'] >= 3),  # 3-Day Streak
        (6, stats['current_streak'] >= 7),  # Week Warrior
        (7, stats['current_streak'] >= 30), # Month Champion
        (8, stats['total_points'] >= 100),  # Point Collector
        (9, stats['total_points'] >= 500),  # Point Master
        (10, stats['total_pomodoros'] >= 10), # Focused
        (11, stats['total_pomodoros'] >= 50), # Deep Worker
    ]
    
    for achievement_id, condition in achievements_to_check:
        if condition:
            cursor.execute('''
                UPDATE achievements 
                SET unlocked = 1, unlocked_at = ?
                WHERE id = ? AND unlocked = 0
            ''', (datetime.now().isoformat(), achievement_id))

@app.route('/api/reset-stats', methods=['POST'])
def reset_stats():
    """Reset user statistics (for testing)"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('''
        UPDATE user_stats 
        SET total_points = 0, current_streak = 0, longest_streak = 0, last_activity_date = NULL, total_pomodoros = 0, total_focus_time = 0
        WHERE id = 1
    ''')
    conn.commit()
    conn.close()
    
    return jsonify({'message': 'Stats reset successfully'}), 200

@app.route('/api/reset-achievements', methods=['POST'])
def reset_achievements():
    """Reset all achievements to locked state and reset user stats"""
    conn = get_db()
    cursor = conn.cursor()
    
    # Reset achievements
    cursor.execute('''
        UPDATE achievements 
        SET unlocked = 0, unlocked_at = NULL
    ''')
    
    # Reset user stats (points, streaks, pomodoros)
    cursor.execute('''
        UPDATE user_stats 
        SET total_points = 0, current_streak = 0, longest_streak = 0, last_activity_date = NULL, total_pomodoros = 0, total_focus_time = 0
        WHERE id = 1
    ''')
    
    conn.commit()
    conn.close()
    
    return jsonify({'message': 'Achievements and stats reset successfully'}), 200

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
