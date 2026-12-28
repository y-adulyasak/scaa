# Setting up the tutor in your web browser

This sets up the tutor with student ID checks and daily hint limits, using only web pages: no terminal, no installs. It takes about 30 minutes. You will need:

- the file `tutor-server.js` (the tutor server, one file to copy and paste)
- the files `index.html`, `exercises.js` and `tutor-prompt.js` (the practice page)
- your class list: a CSV or text file with the student IDs in the first column

You create two free or low-cost accounts: **Claude Console** (for the AI, pay per use) and **Cloudflare** (free, runs the server).

---

## Part 1. Get a Claude API key (5 minutes)

1. Go to [platform.claude.com](https://platform.claude.com) and create an account. This is separate from a claude.ai chat subscription.
2. Add a small amount of credit under **Billing** (with the Haiku model, $5 covers several thousand hints).
3. Set a **monthly spend limit** for the workspace, under **Limits**. This is your hard cap on cost.
4. Under **API keys**, choose **Create key**, give it a name such as `python-tutor`, and copy the key. Keep it somewhere safe for Part 2, step 5. Don't share it or put it in the practice page.

## Part 2. Create the tutor server on Cloudflare (15 minutes)

1. **Create an account** at [dash.cloudflare.com](https://dash.cloudflare.com/sign-up). The free plan is enough.

2. **Create the Worker** (Cloudflare's name for a small server):
   - In the left menu, open **Workers & Pages**, select **Create application**, then **Start with Hello World!** and **Get started**.
   - Name it `sc-python-tutor`, then select **Deploy**.
   - Its address appears on the next page, like `https://sc-python-tutor.<your-name>.workers.dev`. Note it down.

3. **Create the database** (it stores the class list and the daily hint counts):
   - In the left menu, open **Storage & Databases**, then **D1 SQL database**, and select **Create Database**.
   - Name it `tutor`, then select **Create**. You don't need to create any tables: the tutor does that itself.

4. **Connect the database to the Worker:**
   - Go back to **Workers & Pages** and open `sc-python-tutor`.
   - Open the **Bindings** tab, select **Add binding**, choose **D1 database**, then **Add binding**.
   - For **Variable name**, type `DB` (exactly, in capitals). Choose the `tutor` database, then select **Add binding**.

5. **Add the two secrets:**
   - Still in `sc-python-tutor`, open **Settings**, find **Variables and Secrets**, and select **Add**.
   - Type: **Secret**. Name: `ANTHROPIC_API_KEY`. Value: the key from Part 1.
   - Select **Add variable** for a second one. Type: **Secret**. Name: `ADMIN_PASSWORD`. Value: a password you choose, for the class-list page.
   - Select **Deploy**.

6. **Paste the tutor's code:**
   - Open `sc-python-tutor` and select the **Edit code** icon (**</>**) at the top right.
   - In the editor, click in `worker.js`, select everything (Ctrl+A, or Cmd+A on a Mac) and delete it.
   - Open `tutor-server.js` in any text editor (Notepad, TextEdit), select all, copy, and paste it into the empty `worker.js`.
   - Select **Deploy** (in some layouts: **Save**, then on the Worker's **Deployments** tab select **Deploy version** and **Deploy**).

7. **Check it works:** open the Worker's address from step 2 in your browser. It should say **Tutor is running.** If it says "Setup not finished", redo step 4.

8. **Set the class code** (the tutor refuses everyone until there is one):
   - On the same `/admin` page, type your admin password, type a code under **Class code** (4 to 40 letters or digits, no spaces) and select **Save class code**. **Show** displays the current code.
   - Give the code to students in class or on Canvas, not on the public practice page or in GitHub. Students type it once per browser, together with their student ID. Capital letters don't matter.
   - To shut out someone who has the code, save a new one. Every student then types the new code once.

9. **Upload the class list:**
   - Open the same address with `/admin` at the end, for example `https://sc-python-tutor.<your-name>.workers.dev/admin`.
   - Type your admin password. Then either choose your CSV/text file, or paste the IDs (one per line; you can copy a column straight from Excel).
   - Select **Add to class list**. It says how many new IDs were added and lists any lines it skipped. Students already on the list stay.
   - **Replace the whole list** makes the pasted IDs the only ones on the list.
   - **Delete students** (for a new term) deletes every ID except the ones you list as IDs that won't be deleted, such as `TEST001`. Press **Preview** first: it shows how many IDs will be deleted and kept, then **Delete** does it. This can't be undone.
   - To add late registrations, paste only the new IDs and select **Add to class list**.
   - **Show usage** on the same page shows hints per day and who used most this week.
   - **Show class list** on the same page lists every student ID with the hints used and left this week, and a **Reset** button on each row. It needs the admin password.
   - **Reset a student's hints** on the same page gives one ID its full weekly hints again. It starts filled in with `TEST001`, your test ID; type another ID to reset a student. It uses the same admin password.

## Part 3. Put the practice page online with GitHub Pages (10 minutes)

1. In your repository on github.com (for example `scaa`), select **Add file**, then **Upload files**. Upload `index.html`, `exercises.js` and `tutor-prompt.js`. To put them in a folder, type `pythontutor/` before the file names, or create the folder first with **Add file → Create new file** and the name `pythontutor/README.md`.
2. Open `pythontutor/index.html` on GitHub and select the pencil icon to edit it. Near the top of the script, find
   `const TUTOR_URL = "";`
   and put your Worker's address between the quotes, for example
   `const TUTOR_URL = "https://sc-python-tutor.<your-name>.workers.dev";`
   Then select **Commit changes**.
3. In the repository, open **Settings**, then **Pages**. Under **Build and deployment**, choose **Deploy from a branch**, pick your main branch (`master`) and the `/ (root)` folder, and select **Save**.
4. After a minute or two, the page is at `https://y-adulyasak.github.io/scaa/pythontutor/`. Open it, write some code in an exercise, press **Ask the tutor**, and enter a student ID from your list.

The Worker only answers requests from `https://y-adulyasak.github.io`. If the page lives anywhere else, change `ALLOWED_PAGES` (next section).

---

## Protection against bots and spam

- **Every tutor request** needs a student ID on the class list and the class code, checked on the server. A bot that skips the page gets nothing.
- **Wrong tries:** after 3 wrong tries (wrong ID or wrong code), only that browser is locked for 15 minutes. Other students keep working, even on the same campus Wi-Fi, and so does the real student whose ID was typed. **Sign-in locks** on the admin page shows the locks, and **Unlock all** lifts them. The message is the same for a wrong ID and a wrong code, so nobody can test which IDs exist.
- **Admin page:** after 5 wrong admin passwords from one network, the admin page is locked there for 15 minutes. Students are not affected.
- **Hint limits:** 6 hints per minute and 30 per week per student, and 2,000 per day for the whole class. A wrong sign-in never reaches Claude, so it costs nothing.
- **Hard cap on cost:** keep the monthly spend limit from Part 1 (Claude Console, **Settings → Limits**). Whatever happens, the bill can't go above it.
- **Cloudflare:** the free `workers.dev` address can't use Cloudflare's rate-limiting rules, which need your own domain, and Workers' built-in rate-limit setting can't be set from the dashboard. The limits above are in `tutor-server.js` instead, so nothing needs setting in Cloudflare.

## Changing settings later

Open the Worker, select **Edit code**, change the values in the **SETTINGS** block at the top of the file, then **Deploy** again:

| Setting | Default | What it does |
|---|---|---|
| `ALLOWED_PAGES` | `["https://y-adulyasak.github.io"]` | Pages allowed to use the tutor |
| `MODEL` | `"claude-haiku-5-5"` | The Claude model. `"claude-sonnet-5-5"` gives more careful hints at about 20 times the cost |
| `WEEKLY_HINTS_PER_STUDENT` | `30` | Hints per student per week (resets Monday at midnight) |
| `HINTS_PER_MINUTE_PER_STUDENT` | `6` | Stops rapid-fire asking |
| `DAILY_HINTS_CLASS` | `2000` | Hints for the whole class per day |
| `TIMEZONE` | `"America/Toronto"` | When the limits reset (midnight in this time zone; the student limit on Mondays) |

The tutor's rules (what it may and may not say) are in `TUTOR_RULES`, just below the settings.

Adding or changing exercises needs no change to the server: edit `exercises.js` on GitHub.

## If something goes wrong

| What you see | What to check |
|---|---|
| "The tutor is not set up yet (no API key)" | Part 2, step 5: the secret name must be exactly `ANTHROPIC_API_KEY`, then Deploy |
| "That student ID is not on the class list" | The ID is missing from the list you saved in Part 2, step 8 |
| "This page is not allowed to use the tutor" | The page's address isn't in `ALLOWED_PAGES` |
| "The tutor is unavailable right now" | The Claude account may be out of credit or past its spend limit. In Cloudflare, the Worker's **Logs** show the exact error |
| Nothing happens when students press Ask the tutor | `TUTOR_URL` in `index.html` is empty or has a typo |

The costs: Cloudflare's free plan covers this use. Claude's Haiku model costs about 0.04 cents per hint, so about $0.60 for 80 students asking 20 hints each.
