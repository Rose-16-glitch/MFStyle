# Fhiel'Style Boutique Management System - Installation Guide

## Requirements
- Python 3.8 or higher
- pip (Python package installer)

## Installation Steps

### 1. Install Python Dependencies
```bash
pip install flask
```

### 2. Project Structure
Create the following folder structure:
```
fhielstyle-boutique/
├── app.py
├── templates/
│   ├── base.html
│   ├── login.html
│   ├── dashboard.html
│   ├── rentals.html
│   ├── appointments.html
│   ├── wedding_packages.html
│   ├── products.html
│   ├── clients.html
│   └── todo.html
└── static/
    └── styles.css
```

### 3. Setup Files

1. Copy `app.py` to your project root
2. Copy `styles.css` to `static/styles.css`
3. Copy all HTML templates to `templates/` folder

### 4. Configuration

Edit `app.py` and change the secret key:
```python
app.secret_key = 'your-random-secret-key-here'
```

### 5. Run the Application

```bash
python app.py
```

The application will be available at: http://localhost:5000

### 6. Default Login Credentials

- **Username:** admin
- **Password:** admin

⚠️ **Important:** Change these credentials in production!

## Features

✅ **White Background Design** - Clean, professional appearance
✅ **Black Header** - Modern navigation with menu button
✅ **Pink Buttons** - Consistent branding throughout
✅ **Side Menu Navigation** - Easy access to all pages
✅ **Dashboard** - Overview of business statistics
✅ **Appointments Management** - Schedule and track appointments
✅ **Rentals System** - Manage clothing rentals with print receipts
✅ **Wedding Packages** - Create formal agreements for wedding services
✅ **Products Catalog** - Showcase your inventory
✅ **Client Management** - Track customer information
✅ **To-Do Lists** - Organize daily tasks

## Customization

### Change Colors
Edit `styles.css` and modify:
- Pink color: `#ec4899` (search and replace)
- Black header: `.header { background-color: #000000; }`

### Add Database Support
For production, replace the in-memory lists with a proper database:
1. Install SQLAlchemy: `pip install flask-sqlalchemy`
2. Configure database connection in `app.py`
3. Create database models

### Security Enhancements
For production deployment:
1. Use environment variables for secret keys
2. Implement proper authentication (bcrypt for passwords)
3. Add CSRF protection
4. Use HTTPS
5. Implement proper session management

## Production Deployment

### Using Gunicorn (Linux/Mac)
```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### Using Waitress (Windows)
```bash
pip install waitress
waitress-serve --host=0.0.0.0 --port=5000 app:app
```

## Database Migration (Optional)

To use SQLite database instead of in-memory storage:

1. Install SQLAlchemy:
```bash
pip install flask-sqlalchemy
```

2. Add to `app.py`:
```python
from flask_sqlalchemy import SQLAlchemy

app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///boutique.db'
db = SQLAlchemy(app)
```

3. Create models for each data type (Rental, Appointment, etc.)

## Support

For issues or questions, refer to:
- Flask Documentation: https://flask.palletsprojects.com/
- Python Documentation: https://docs.python.org/

## License

This is a custom boutique management system for Fhiel'Style.
