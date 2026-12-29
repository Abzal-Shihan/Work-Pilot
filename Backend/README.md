# WorkPilot backend setup

## Browser push reminders

Browser push uses VAPID keys. Generate a key pair locally:

```powershell
npx web-push generate-vapid-keys
```

Set the generated values in the backend environment (never commit the private
key):

```text
WEB_PUSH_PUBLIC_KEY=...
WEB_PUSH_PRIVATE_KEY=...
WEB_PUSH_SUBJECT=mailto:admin@your-company.example
```

Restart the backend after setting both keys. Employees can then opt in using
**Enable Browser Push**. In-app reminders work without push keys. Push delivery
requires a browser that supports service workers and a secure origin (HTTPS, or
localhost during development).

The backend checks due tasks every 15 minutes. It sends a reminder on the UTC
calendar day before a task is due and again on its due date. Completed and
submitted tasks are skipped.

## Employee photos

Optional employee photos are validated JPEG, PNG, or WebP images up to 2 MB and
are stored under `uploads/employees`. Use persistent storage for that directory
in production deployments so photos survive restarts and redeployments.

Run backend checks with:

```powershell
npm test
```
