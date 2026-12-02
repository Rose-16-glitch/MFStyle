# Fhiel'Style Boutique Management System - Flask Application
# Install required packages: pip install flask

from flask import Flask, render_template, request, redirect, url_for, session, flash
from datetime import datetime
import os

app = Flask(__name__)
app.secret_key = 'your-secret-key-here'  # Change this to a random secret key

# Mock data storage (use database in production)
rentals = [
    {
        'id': 1,
        'client': 'Sarah Johnson',
        'item': 'Wedding Gown - Classic White',
        'rentalDate': '2026-03-15',
        'returnDate': '2026-03-20',
        'price': '$500',
        'status': 'Active'
    },
    {
        'id': 2,
        'client': 'Emily Rodriguez',
        'item': 'Bridesmaid Dress - Pink',
        'rentalDate': '2026-03-18',
        'returnDate': '2026-03-22',
        'price': '$150',
        'status': 'Active'
    }
]

appointments = [
    {
        'id': 1,
        'client': 'Jennifer Smith',
        'service': 'Wedding Dress Fitting',
        'date': '2026-04-05',
        'time': '10:00 AM',
        'status': 'Confirmed'
    }
]

wedding_packages = [
    {
        'id': 1,
        'brideName': 'Sarah Johnson',
        'groomName': 'Michael Chen',
        'weddingDate': '2026-04-15',
        'packageType': 'Premium Wedding Package',
        'items': ['Wedding Gown - Classic White', 'Bridesmaid Dresses (5)', 'Flower Girl Dress'],
        'totalPrice': '$3,500',
        'deposit': '$1,000',
        'status': 'Active',
        'createdDate': '2026-03-10'
    }
]

products = [
    {
        'id': 1,
        'name': 'Classic White Wedding Gown',
        'category': 'Wedding Gowns',
        'price': '$2,500',
        'stock': 3,
        'description': 'Elegant A-line wedding gown with lace details'
    }
]

clients = [
    {
        'id': 1,
        'name': 'Sarah Johnson',
        'email': 'sarah@example.com',
        'phone': '(555) 123-4567',
        'joinDate': '2026-01-15'
    }
]

todos = [
    {
        'id': 1,
        'task': 'Order new wedding gown samples',
        'priority': 'High',
        'dueDate': '2026-04-10',
        'completed': False
    }
]

# Authentication check
def is_authenticated():
    return session.get('authenticated', False)

# Routes
@app.route('/')
def index():
    if not is_authenticated():
        return redirect(url_for('login'))
    return redirect(url_for('dashboard'))

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        username = request.form.get('username')
        password = request.form.get('password')
        
        # Simple authentication (use proper authentication in production)
        if username == 'admin' and password == 'admin':
            session['authenticated'] = True
            session['username'] = username
            flash('Login successful!', 'success')
            return redirect(url_for('dashboard'))
        else:
            flash('Invalid credentials', 'error')
    
    return render_template('login.html')

@app.route('/logout')
def logout():
    session.clear()
    flash('Logged out successfully', 'success')
    return redirect(url_for('login'))

@app.route('/dashboard')
def dashboard():
    if not is_authenticated():
        return redirect(url_for('login'))
    
    stats = {
        'total_rentals': len([r for r in rentals if r['status'] == 'Active']),
        'total_appointments': len([a for a in appointments if a['status'] == 'Confirmed']),
        'total_clients': len(clients),
        'pending_todos': len([t for t in todos if not t['completed']])
    }
    
    return render_template('dashboard.html', stats=stats)

@app.route('/appointments')
def appointments_page():
    if not is_authenticated():
        return redirect(url_for('login'))
    return render_template('appointments.html', appointments=appointments)

@app.route('/appointments/add', methods=['POST'])
def add_appointment():
    if not is_authenticated():
        return redirect(url_for('login'))
    
    new_appointment = {
        'id': len(appointments) + 1,
        'client': request.form.get('client'),
        'service': request.form.get('service'),
        'date': request.form.get('date'),
        'time': request.form.get('time'),
        'status': 'Confirmed'
    }
    appointments.append(new_appointment)
    flash('Appointment added successfully!', 'success')
    return redirect(url_for('appointments_page'))

@app.route('/rentals')
def rentals_page():
    if not is_authenticated():
        return redirect(url_for('login'))
    return render_template('rentals.html', rentals=rentals)

@app.route('/rentals/add', methods=['POST'])
def add_rental():
    if not is_authenticated():
        return redirect(url_for('login'))
    
    new_rental = {
        'id': len(rentals) + 1,
        'client': request.form.get('client'),
        'item': request.form.get('item'),
        'rentalDate': request.form.get('rentalDate'),
        'returnDate': request.form.get('returnDate'),
        'price': request.form.get('price'),
        'status': 'Active'
    }
    rentals.append(new_rental)
    flash('Rental added successfully!', 'success')
    return redirect(url_for('rentals_page'))

@app.route('/wedding-packages')
def wedding_packages_page():
    if not is_authenticated():
        return redirect(url_for('login'))
    return render_template('wedding_packages.html', packages=wedding_packages)

@app.route('/wedding-packages/add', methods=['POST'])
def add_wedding_package():
    if not is_authenticated():
        return redirect(url_for('login'))
    
    items = []
    if request.form.get('weddingGown'):
        items.append(f"Wedding Gown - {request.form.get('weddingGown')}")
    if request.form.get('bridesmaidsCount'):
        items.append(f"Bridesmaid Dresses ({request.form.get('bridesmaidsCount')})")
    
    new_package = {
        'id': len(wedding_packages) + 1,
        'brideName': request.form.get('brideName'),
        'groomName': request.form.get('groomName'),
        'weddingDate': request.form.get('weddingDate'),
        'packageType': request.form.get('packageType'),
        'items': items,
        'totalPrice': request.form.get('totalPrice'),
        'deposit': request.form.get('deposit'),
        'status': 'Pending',
        'createdDate': datetime.now().strftime('%Y-%m-%d')
    }
    wedding_packages.append(new_package)
    flash('Wedding package created successfully!', 'success')
    return redirect(url_for('wedding_packages_page'))

@app.route('/products')
def products_page():
    if not is_authenticated():
        return redirect(url_for('login'))
    return render_template('products.html', products=products)

@app.route('/clients')
def clients_page():
    if not is_authenticated():
        return redirect(url_for('login'))
    return render_template('clients.html', clients=clients)

@app.route('/clients/add', methods=['POST'])
def add_client():
    if not is_authenticated():
        return redirect(url_for('login'))
    
    new_client = {
        'id': len(clients) + 1,
        'name': request.form.get('name'),
        'email': request.form.get('email'),
        'phone': request.form.get('phone'),
        'joinDate': datetime.now().strftime('%Y-%m-%d')
    }
    clients.append(new_client)
    flash('Client added successfully!', 'success')
    return redirect(url_for('clients_page'))

@app.route('/todo')
def todo_page():
    if not is_authenticated():
        return redirect(url_for('login'))
    return render_template('todo.html', todos=todos)

@app.route('/todo/add', methods=['POST'])
def add_todo():
    if not is_authenticated():
        return redirect(url_for('login'))
    
    new_todo = {
        'id': len(todos) + 1,
        'task': request.form.get('task'),
        'priority': request.form.get('priority'),
        'dueDate': request.form.get('dueDate'),
        'completed': False
    }
    todos.append(new_todo)
    flash('Task added successfully!', 'success')
    return redirect(url_for('todo_page'))

@app.route('/todo/toggle/<int:todo_id>')
def toggle_todo(todo_id):
    if not is_authenticated():
        return redirect(url_for('login'))
    
    for todo in todos:
        if todo['id'] == todo_id:
            todo['completed'] = not todo['completed']
            break
    
    return redirect(url_for('todo_page'))

if __name__ == '__main__':
    # Create templates folder if it doesn't exist
    os.makedirs('templates', exist_ok=True)
    os.makedirs('static', exist_ok=True)
    
    app.run(debug=True, host='0.0.0.0', port=5000)
