// ================== 1. IMPORTS ==================
const express = require('express');
const bodyParser = require('body-parser');
const db = require('./db/connection');

const app = express();
app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: true }));

// ================== 2. BASIC GET ROUTES ==================
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/views/index.html');
});

app.get('/student', (req, res) => {
    res.sendFile(__dirname + '/views/student.html');
});

app.get('/admin', (req, res) => {
    res.sendFile(__dirname + '/views/admin.html');
});

// ================== 3. POST ROUTES ==================
app.post('/login', (req, res) => {

    const { username, password } = req.body;

    db.query(
        "SELECT * FROM users WHERE username=? AND password=?",
        [username, password],
        (err, result) => {
            if (result.length > 0) {
                res.redirect('/admin');
            } else {
                res.send("Invalid Login <br><a href='/login'>Try again</a>");
            }
        }
    );
});

app.post('/add-room', (req, res) => {

    const { room_no, capacity } = req.body;

    db.query(
        "INSERT INTO rooms VALUES (?, ?, 0)",
        [room_no, capacity],
        () => res.redirect('/rooms')
    );
});

app.post('/add-student', (req, res) => {

    const { name, email, room_no } = req.body;

    db.query(
        "INSERT INTO students (name,email,room_no) VALUES (?,?,?)",
        [name, email, room_no],
        () => res.redirect('/students')
    );
});

// ================== 4. DISPLAY ROUTES (YOUR CODE) ==================
app.get('/students', (req, res) => {

    db.query("SELECT * FROM students", (err, result) => {

        let html = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Students</title>
            <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
        </head>
        <body class="container mt-5">

        <h2 class="mb-4">🎓 Students List</h2>

        <table class="table table-bordered table-striped">
            <thead class="table-dark">
                <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Room No</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
        `;

        result.forEach(s => {
            html += `
            <tr>
                <td>${s.name}</td>
                <td>${s.email}</td>
                <td>${s.room_no}</td>
                <td>
                    <a href="/edit-student/${s.student_id}" class="btn btn-warning btn-sm">
                        Edit
                    </a>
                    <a href="/delete-student/${s.student_id}" class="btn btn-danger btn-sm ms-1"
                       onclick="return confirm('Are you sure you want to delete this student?')">
                        Delete
                    </a>
                </td>
            </tr>
            `;
        });

        html += `
            </tbody>
        </table>

        <a href="/" class="btn btn-secondary">Home</a>

        </body>
        </html>
        `;

        res.send(html);
    });
});
app.get('/rooms', (req, res) => {

    db.query("SELECT * FROM rooms", (err, result) => {

        let html = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Rooms</title>
            <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
        </head>
        <body class="container mt-5">

        <h2 class="mb-4">🏠 Rooms List</h2>

        <table class="table table-bordered table-hover">
            <thead class="table-dark">
                <tr>
                    <th>Room No</th>
                    <th>Capacity</th>
                    <th>Occupied</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
        `;

        result.forEach(r => {
            html += `
            <tr>
                <td>${r.room_no}</td>
                <td>${r.capacity}</td>
                <td>${r.occupied}</td>
                <td>
                    <a href="/edit-room/${r.room_no}" class="btn btn-warning btn-sm">
                        Edit
                    </a>
                    <a href="/delete-room/${r.room_no}" class="btn btn-danger btn-sm ms-1"
                       onclick="return confirm('Delete this room?')">
                        Delete
                    </a>
                </td>
            </tr>
            `;
        });

        html += `
            </tbody>
        </table>

        <a href="/" class="btn btn-secondary">Home</a>

        </body>
        </html>
        `;

        res.send(html);
    });
});
app.get('/edit-student/:id', (req, res) => {

    const studentId = req.params.id;

    db.query(
        "SELECT * FROM students WHERE student_id = ?",
        [studentId],
        (err, result) => {

            if (result.length === 0) {
                res.send("Student not found");
                return;
            }

            const s = result[0];

            res.send(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Edit Student</title>
                <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
            </head>
            <body class="container mt-5">

            <h2 class="mb-4">✏️ Edit Student</h2>

            <form action="/update-student/${s.student_id}" method="POST"
                  class="card p-4 shadow">

                <div class="mb-3">
                    <label class="form-label">Name</label>
                    <input type="text" name="name" class="form-control"
                           value="${s.name}" required>
                </div>

                <div class="mb-3">
                    <label class="form-label">Email</label>
                    <input type="email" name="email" class="form-control"
                           value="${s.email}" required>
                </div>

                <div class="mb-3">
                    <label class="form-label">Room Number</label>
                    <input type="number" name="room_no" class="form-control"
                           value="${s.room_no}" required>
                </div>

                <button type="submit" class="btn btn-success">
                    Update Student
                </button>

                <a href="/students" class="btn btn-secondary ms-2">
                    Cancel
                </a>
            </form>

            </body>
            </html>
            `);
        }
    );
});

app.post('/update-student/:id', (req, res) => {
    const { name, email, room_no } = req.body;
    db.query(
        "UPDATE students SET name=?,email=?,room_no=? WHERE student_id=?",
        [name, email, room_no, req.params.id],
        () => res.redirect('/students')
    );
});
app.get('/edit-room/:room_no', (req, res) => {

    const roomNo = req.params.room_no;

    db.query(
        "SELECT * FROM rooms WHERE room_no = ?",
        [roomNo],
        (err, result) => {

            if (result.length === 0) {
                res.send("Room not found");
                return;
            }

            const r = result[0];

            res.send(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Edit Room</title>
                <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
            </head>
            <body class="container mt-5">

            <h2 class="mb-4">✏️ Edit Room</h2>

            <form action="/update-room/${r.room_no}" method="POST"
                  class="card p-4 shadow">

                <div class="mb-3">
                    <label class="form-label">Room Number</label>
                    <input type="number" class="form-control"
                           value="${r.room_no}" disabled>
                </div>

                <div class="mb-3">
                    <label class="form-label">Capacity</label>
                    <input type="number" name="capacity" class="form-control"
                           value="${r.capacity}" required>
                </div>

                <div class="mb-3">
                    <label class="form-label">Occupied</label>
                    <input type="number" name="occupied" class="form-control"
                           value="${r.occupied}" required>
                </div>

                <button type="submit" class="btn btn-success">
                    Update Room
                </button>

                <a href="/rooms" class="btn btn-secondary ms-2">
                    Cancel
                </a>
            </form>

            </body>
            </html>
            `);
        }
    );
});
app.post('/update-room/:room_no', (req, res) => {

    const roomNo = req.params.room_no;
    const { capacity, occupied } = req.body;

    db.query(
        "UPDATE rooms SET capacity = ?, occupied = ? WHERE room_no = ?",
        [capacity, occupied, roomNo],
        (err) => {

            if (err) {
                res.send("Error updating room");
                return;
            }

            res.redirect('/rooms');
        }
    );
});
app.get('/delete-student/:id', (req, res) => {
    db.query(
        "DELETE FROM students WHERE student_id=?",
        [req.params.id],
        () => res.redirect('/students')
    );
});
app.get('/delete-room/:room_no', (req, res) => {
    db.query(
        "DELETE FROM rooms WHERE room_no=?",
        [req.params.room_no],
        () => res.redirect('/rooms')
    );
});

// ================== 5. START SERVER ==================
app.listen(1000, () => {
    console.log("Server running at http://localhost:1000");
});
