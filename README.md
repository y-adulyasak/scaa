# Supply chain analytics: Python practice with an AI tutor

- **Practice page:** [`pythontutor/`](pythontutor/), served at https://y-adulyasak.github.io/scaa/pythontutor/ once GitHub Pages is on.
  Students write Python in the browser, run it, get an automatic check, and can ask an AI tutor for hints that never give the solution. They type their student ID the first time they ask.
- **Exercises:** edit [`pythontutor/exercises.js`](pythontutor/exercises.js). The server needs no change when exercises change.
- **Tutor server:** [`server/tutor-server.js`](server/tutor-server.js) is the single file pasted into the Cloudflare dashboard; [`server/setup-in-the-browser.md`](server/setup-in-the-browser.md) has the setup steps. It holds no keys or student data: those live in Cloudflare.
