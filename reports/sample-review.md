# PatchPilot AI Review

Findings: 5

## 1. Admin route without visible auth guard
- File: routes/admin.js
- Line: 2
- Severity: high
- Category: security

Evidence:
```
app.get('/admin/users', async (req, res) => {
```

Fix: Add authentication and authorization middleware before handler execution.

## 2. Possible SQL injection
- File: routes/admin.js
- Line: 4
- Severity: high
- Category: security

Evidence:
```
  const users = await db.query("SELECT * FROM users WHERE role = '" + role + "'");
```

Fix: Use parameterized queries / prepared statements instead of string concatenation.

## 3. Admin route without visible auth guard
- File: routes/admin.js
- Line: 8
- Severity: high
- Category: security

Evidence:
```
app.post('/admin/reset-password', async (req, res) => {
```

Fix: Add authentication and authorization middleware before handler execution.

## 4. Possible SQL injection
- File: routes/admin.js
- Line: 10
- Severity: high
- Category: security

Evidence:
```
  await db.query('UPDATE users SET password = "changeme" WHERE id = ' + userId);
```

Fix: Use parameterized queries / prepared statements instead of string concatenation.

## 5. Hardcoded secret detected
- File: routes/admin.js
- Line: 10
- Severity: high
- Category: security

Evidence:
```
  await db.query('UPDATE users SET password = "changeme" WHERE id = ' + userId);
```

Fix: Move secrets to environment variables and rotate exposed credentials.


