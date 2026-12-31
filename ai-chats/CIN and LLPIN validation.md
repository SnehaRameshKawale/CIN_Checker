# CIN and LLPIN validation

## You

see if you want to check whther cin or llpin eneterd is valid thourgh your website what we can use then ?

---

## Claude

I'll check which verification options are available right now for CIN and LLPIN.

Use two layers: a **format check** in your own code, then a **lookup API** to confirm the company or LLP actually exists. A correctly formatted number can still be fake.

**1. Format check (free, instant)**

```js
const CIN   = /^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/;  // 21 characters
const LLPIN = /^[A-Z]{3}-?\d{4}$/;                       // e.g. AAB-1234

function checkId(input) {
  const id = input.trim().toUpperCase();
  if (CIN.test(id))   return { type: "CIN", id };
  if (LLPIN.test(id)) return { type: "LLPIN", id };
  return null; // show "Invalid CIN/LLPIN format"
}
```

**2. Existence check**

One vendor notes that MCA has no official public API, and the MCA website search uses a captcha, so it isn't suited to automating from your site. Your options:

| Option | CIN | LLPIN | Good for |
|---|---|---|---|
| [Sandbox.co.in](https://developer.sandbox.co.in/api-reference/kyc/mca/overview) | Yes | Yes | Simple integration; one field takes either number |
| [Decentro](https://decentro.tech/api-hub/mca-verification-api) | Yes | Yes | KYB checks that also need DIN or FCRN |
| [IDSpay](https://www.idspay.in/company-cin-verification-api) | Yes | Yes | Another one to get a price quote from |
| [data.gov.in company master data](https://www.data.gov.in/resource/registrars-companies-roc-wise-company-master-data) | Yes | Not confirmed | A free option; it may lag behind MCA's live records |

**My suggestion:** for a live website that accepts both numbers, start with a paid API such as Sandbox. Compare price per lookup, how fresh the data is and whether there's a test mode. I haven't compared prices or tested any of these.

**How to wire it up**

1. The user enters the number, and the browser runs the format check.
2. Your **backend** calls the API. Never put the API key in frontend code.
3. Show the registered name and status, and check that the name matches what the user typed. A struck-off company still has a validly formatted CIN.
4. Cache results and rate-limit requests so nobody can run up your bill.
5. If the API is down, mark the entry "pending verification" rather than "invalid".

If you tell me your backend (Node, PHP, Python, etc.) and which provider you pick, I can write the integration code.

---

## You

i want the free option

---

## Claude

The best free fit I found is [India Company Master Data API](https://github.com/shrinivas-sn/india-company-master-api). It needs no key or signup, accepts both CIN and LLPIN, and can be called straight from your web page.

```html
<input id="cin" placeholder="Enter CIN or LLPIN">
<button id="btn">Verify</button>
<p id="out"></p>

<script>
const out = document.getElementById("out");

document.getElementById("btn").onclick = async () => {
  let id = document.getElementById("cin").value.trim().toUpperCase();
  id = id.replace(/^([A-Z]{3})(\d{4})$/, "$1-$2");   // AAB1234 -> AAB-1234

  const isCIN = /^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/.test(id);
  const isLLPIN = /^[A-Z]{3}-\d{4}$/.test(id);
  if (!isCIN && !isLLPIN) { out.textContent = "Invalid format"; return; }

  out.textContent = "Checking...";
  try {
    const res = await fetch(
      `https://india-company-master-api.vercel.app/v1/company/${id}`);
    if (res.ok) {
      const data = await res.json();
      console.log(data);   // see which fields you want to show
      out.textContent = "Found in MCA records";
    } else if (res.status === 404) {
      out.textContent = "Format is OK, but not found. Please verify manually.";
    } else {
      out.textContent = "Couldn't check right now. Try again later.";
    }
  } catch {
    out.textContent = "Couldn't check right now. Try again later.";
  }
};
</script>
```

I couldn't test this, because my network settings block that site. Try it with a few numbers you know are real, including an LLPIN.

**Limits to know before going live**

- **Old data:** when the project was last researched, the latest registration date in it was 30/12/2025. Newer companies may show "not found", so don't reject anyone on that alone.
- **LLP coverage is unconfirmed:** it takes LLPINs, but doesn't say how many LLPs it holds.
- **Request cap:** you get 100 requests per IP per 15 minutes.
- **No guarantee:** it's an independent GitHub project, not a government service, so it could change or stop.

**A correction:** I listed data.gov.in as a free option, but the page I linked says no API exists for that resource.

If a wrong result would matter, such as for payments, loans or legal onboarding, don't rely on this free service alone. Check those cases by hand on the MCA portal.

---

## You

okyy see i actully wants to build an webiste 

informatioon is given now i am continuesd which tech stack to use whicih will be easily deployed and work best ?

### Attachment: Pasted text 1

Text available in Claude:

```text
CIN checker
Thank you for applying to FileSure. This is your take-home project: one task, about 3 hours.

FileSure (filesure.in) holds the official records of every Indian company and LLP: master data, directors, financials, filings and the original MCA documents. A small team builds it with the best AI tools available.

Use AI. We expect it. Claude, ChatGPT, Cursor, Copilot, anything you like. We are not testing whether you can work without AI. We are testing how well you work with it: how you prompt it, how you check it, and what you make with it.

There is one task. It takes about 3 hours. Send everything from the [Send your work](https://careers.filesure.in/project/send) tab by Saturday, 2 January at 11:59 pm India time.

The task: build a CIN checker
Every Indian company has a 21-character Corporate Identity Number (CIN), for example L17110MH1973PLC019786. Every LLP has an LLPIN, for example AAA-1234. Build a web page where someone pastes a list of CINs and LLPINs, one per line, and gets back what each one means:

Valid or not (and if not, exactly what is wrong)
Company or LLP
Listed or unlisted
State
Year of incorporation
Company type (public, private, one-person company, government company, …)
Research the CIN format yourself. Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).

How we assess the project. AI steering 35 points, system architecture 20, functionality 20, presentation 15 and design 10. We use automated checks and AI to assess submissions and rank qualified projects for interview slots. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:

How clear and pleasant it is to use, the first time, with no instructions
Layout, typography, spacing and colour
How it looks and works on a phone as well as on a laptop
What it shows when the input is empty, wrong, or very long
What to send
Live link to the page. It must open for anyone, without signing in.
Code repository. A public GitHub link, with all your code pushed.
Your full AI chats. Every conversation you had with AI for this task, unedited. We read them to see how you prompt. For Claude.ai or ChatGPT, share links to the chats, and also save each chat as a Markdown file (.md) in a folder named ai-chats in your repository. Use a chat-export browser extension: it saves the whole chat as Markdown in one click. We need Markdown, not PDF or screenshots. Open the file and check it shows your own messages in full. Don’t ask the AI to write out the chat for you: that is a rewrite, not the chat. We can’t always open share links, and a chat we can’t read counts as not sent. For Claude Code, Cursor or another editor, export the chat history into that same folder.
A video where you show us your project, as you would in a live interview. About 5 minutes, 10 at most. How to make it is just below.
Without the AI chats and the video, the project is not reviewed.

The video: show us your project, as you would in a live interview
Imagine we are sitting across from you and we say, “Show us what you built.” Share your screen, turn your camera on, and talk us through it. About 5 minutes is enough, 10 at most.

We’d like to hear the story of your project:

What you built. Open the page and use it, the way a customer would.
How the parts connect. Trace one example from input to result. What could go wrong and how would you check it? You can use AI throughout. You don’t need to write or explain individual lines of code.
The decisions you made. What did you choose, and why? What did you decide against?
How you steered the AI. What did you ask for, and where did you have to change its direction?
What the AI got wrong. Show us a real example.
How you fixed it. How did you notice, and what did you do?
Talk to us, don’t read to us. In an interview you wouldn’t read your answers from a page, so please don’t do it here, and don’t ask AI to write a script. A few points on paper are fine. So are pauses, small mistakes and simple English. You built this, so nobody can explain it better than you.

If you read from a script, we can’t take your project forward, because we can’t tell what you understand.

The next round: live, with your AI tools
If we shortlist you, we meet for 30 minutes on a video call. You share your screen, and we ask you to change something in your own page, live, using whatever AI tools you like, while you talk us through it.

What we look at
Does it work? We’ll paste in tricky numbers.
Is it well designed? Would a first-time visitor understand it and enjoy it?
How do you prompt? Clear asks, good context, steering the AI when it goes wrong, not just accepting its first answer.
Do you understand what you built? Can you explain it simply?
[Send my project](https://careers.filesure.in/project/send)
```

---

## Claude

For this task I'd use **Vite + TypeScript, hosted on Vercel**, with no backend, database or API.

| Part | Choice | Why |
|---|---|---|
| Build tool | Vite | Quick setup, and it produces a static site |
| Language | TypeScript | Keeps the parsed results consistent and catches mistakes early |
| UI | Plain HTML and CSS | One page doesn't need React, and it's easier to explain and change live |
| Tests | Vitest | Shows how you check tricky inputs |
| Code | Public GitHub repo | Required by the task |
| Hosting | Vercel | Connect the repo and each push redeploys |

If you already know React well, use Vite + React instead. You'll have to change the code live, so familiarity matters more than my preference.

**A simple structure** (architecture is worth 20 points)

```
src/
  parser.ts        // takes one line, returns a result or the exact errors
  codes.ts         // state and company type codes
  ui.ts            // input box, results, empty and error states
  parser.test.ts   // tricky inputs
ai-chats/          // your exported chats
```

**Things to get right**

- **The free API isn't needed.** The task asks what a number *means*, which you can mostly read from the number itself. Say "valid format", not "company exists".
- **LLPINs carry less information.** A number like AAA-1234 doesn't tell you the state, year or listing status. Show "not encoded in LLPIN" rather than guessing.
- **The regex I gave earlier isn't enough.** It only says pass or fail, while the task wants exactly what is wrong, such as "characters 7–8: unknown state code".
- **Long lists need care.** Handle blank lines, extra spaces, lowercase and duplicates, and show a summary like "48 valid, 2 invalid".
- **Keep this chat.** They want every AI conversation about the task, unedited, so export this one too, including the earlier messages if you count them as part of it.

You have until **Saturday, 2 January, 11:59 pm IST**. Leave time for the video.

A good next step is researching the CIN format and agreeing the validation rules before any design. Shall we start there?

---

## You

oky so provide me complete project and make sure all types of data will accpectable and would work correctly and also should take muple data at once oky

---

## Claude

I'll build the whole project. First I'm checking the CIN and LLPIN codes, so the rules don't rest on memory, and then I'll write, test and package it.

One source says a new Delhi code, `DC`, started in 2026. A missing code would make the checker reject real companies, so I'm confirming it.

The check mattered. Recent sources report new registrar codes from 16 February 2026 (`DC`, `MR`, `ME`, `UW`, `WR`), so an older code list would reject real companies. Writing the project now.

All 47 tests pass. Next, a look at the page itself on laptop and phone sizes.

The screenshots show one bug: a correctly typed `AAB-1234` says it was tidied. I'm fixing that, then packaging.

Your project is ready in `cin-checker.zip`. It checks many numbers at once, says what's wrong with invalid ones, filters results and exports to CSV. All 48 tests pass and the build works. I also checked it at laptop and phone widths, and with 3,000 pasted lines.

**Put it online**

1. Unzip it, then run `npm install` and `npm run dev` to try it on your computer (you need [Node.js](https://nodejs.org)).
2. Create a **public** GitHub repo and push the folder.
3. On [vercel.com](https://vercel.com), choose Add New → Project, import the repo and click Deploy.
4. Open the live link on your phone and in a private window, to confirm it works without signing in.

**"All types of data"**

It tidies lowercase, stray spaces and dashes, quotes, list numbering and `CIN:` labels, and takes comma or spreadsheet pastes. Wrong input, such as a PAN or GSTIN, gets a clear reason. No checker can promise to handle everything, so try your own odd inputs. It reads the first 10,000 entries and says if any were left out.

**Check these before you submit**

- **Codes:** my lists of states and company types come from third-party websites, not an official MCA list. This includes the new 2026 codes.
- **Assumptions:** I reject `000000` and `0000` serial numbers, and don't support foreign LLP numbers. Change these if you disagree.
- **Understand it:** read `parser.ts` and trace one number through it. They'll ask you to change the code live.
- **For your video:** one real AI mistake you can show is that my first version said it had "tidied" a correctly typed `AAB-1234`. I spotted it in a screenshot, fixed it and added a test.
- **AI chats:** export this conversation as Markdown into the `ai-chats` folder and push it.

The deadline is **Saturday, 2 January, 11:59 pm IST**. If you want a different look or behaviour, tell me what to change. Your own decisions will also give you more to talk about in the video.

Attachment: cin-checker.zip — file content is not available in this export.

---

## You

i dont have node.js and all so i have to check first wether its installed or not then how to run tell me step by step

---

## Claude

These steps are for Windows, with Mac notes where it differs.

**1. Check whether Node.js is installed**

Press the Windows key, type `cmd` and open **Command Prompt** (on Mac, open **Terminal**). Run these one at a time:

```
node -v
npm -v
```

- If you see version numbers, such as `v24.x.x`, it's installed. You need 20.19 or higher (or 22.12 or higher on version 22), so you can skip to step 3.
- If you see "not recognized" or "command not found", install it.

**2. Install Node.js (only if needed)**

1. Go to [nodejs.org](https://nodejs.org) and download the **LTS** version.
2. Run the installer and keep the default options.
3. **Close Command Prompt, open it again**, and repeat step 1.

**3. Unzip the project**

Right-click `cin-checker.zip` and choose **Extract All** (on Mac, double-click it). Open the folders until you see the one containing `package.json`.

**4. Open Command Prompt in that folder**

On Windows, click the address bar of that folder, type `cmd` and press Enter. On Mac, type `cd ` in Terminal (with a space), drag the folder in and press Enter.

**5. Install and run**

```
npm install
npm run dev
```

The first command needs the internet and may take a minute. The second shows a link like `http://localhost:5173`. Open it in your browser and click **Try an example**.

Keep the window open while you use the page. Press `Ctrl + C` to stop it.

**6. Run the tests (useful for your video)**

```
npm test
```

You should see **48 passed**.

That local link works only on your computer. For the link you submit, we'll put the project on GitHub and Vercel next. If any step shows an error, paste the full message here.

---

## You

can you give me an example

---

## Claude

Here's what it looks like on Windows if you extracted the zip into Downloads. Your folder path and version numbers will differ.

```
C:\Users\Ravi> node -v
v24.11.0

C:\Users\Ravi> npm -v
11.6.1

C:\Users\Ravi> cd Downloads\cin-checker\cin-checker

C:\Users\Ravi\Downloads\cin-checker\cin-checker> npm install
added 40 packages in 20s

C:\Users\Ravi\Downloads\cin-checker\cin-checker> npm run dev
  VITE ready in 300 ms
  ➜  Local:   http://localhost:5173/
```

Type only the part after `>`. If `cd` says the path can't be found, use the address bar method from step 4.

Then open `http://localhost:5173` in your browser and paste these:

```
L17110MH1973PLC019786
AAB-1234
U72900XX2015PTC123456
```

You should get:

| Number | Result |
|---|---|
| `L17110MH1973PLC019786` | Valid: listed public limited company, Maharashtra, 1973 |
| `AAB-1234` | Valid: LLP (state and year aren't part of an LLPIN) |
| `U72900XX2015PTC123456` | Invalid: "XX" is not a known state code |

If you meant an example of something else, such as putting it on GitHub, tell me which.

---

## You

see i want like if enterd every thing on one line then also it should check for valid cin/llpin like when enterd suppose evyerthing on one line like this AAB-1234 U72900XX2015PTC123456 then it should seperate evyerthing where whitespace is or like suppose its like this AAB-1234U72900XX2015PTC123456 then it should seprate cin /llpin one from another like it should be easy to user are you understanding and currently its just checking wether its valid or not right but not whether its actually cin or llpin right and it meets the requirements ?

---

## Claude

Yes. You want it to separate numbers even when they're on one line or stuck together, and to show clearly whether each is a CIN or an LLPIN. I'll add both.

Yes, I've added both. I updated `cin-checker.zip`, so download it again and extract it into a fresh folder. All 62 tests pass.

**Separating numbers**

| You paste | It reads |
|---|---|
| `AAB-1234 U72900XX2015PTC123456` | Two numbers |
| `AAB-1234U72900XX2015PTC123456` | Two numbers |
| `L17110 MH 1973 PLC 019786` | One CIN typed with spaces |

Badly mangled text can still be split wrongly, because there's no certain way to tell where one broken number ends.

**CIN or LLPIN**

Each result now has a **CIN · Company** or **LLPIN · LLP** label, including invalid ones where it can tell. It reads this from the number's pattern. It **doesn't** check that the company really exists, and the task doesn't ask for that.

**Does it meet the requirements?**

| Requirement | Status |
|---|---|
| Valid or not, and what's wrong | Done |
| Company or LLP | Done |
| Listed, state, year, company type | Done for CINs; an LLPIN doesn't contain these |
| Works on phone and laptop | Checked at both widths (phone for this update) |
| Live link | **You still need to do this** (Vercel) |
| Public GitHub code | **Still to do** |
| AI chats in `ai-chats` | **Still to do** |
| 5–10 minute video | **Still to do** |

The splitting is also a good story for your video: you found that the first version didn't separate numbers on one line, and asked for it to be fixed.

Once it runs on your computer, I can take you through GitHub and Vercel step by step.

Attachment: cin-checker.zip — file content is not available in this export.

---

## You

give me only updated files and new files and tell me where to add oky

---

## Claude

`cin-checker-update.zip` has only the 7 files that changed. Your main folder is `cin-checker`, the one that contains `package.json`.

| File | New or updated | Where it goes |
|---|---|---|
| `split.ts` | **New** | `cin-checker\src\` |
| `split.test.ts` | **New** | `cin-checker\src\` |
| `batch.ts` | Updated (replace) | `cin-checker\src\` |
| `main.ts` | Updated (replace) | `cin-checker\src\` |
| `style.css` | Updated (replace) | `cin-checker\src\` |
| `index.html` | Updated (replace) | `cin-checker\` |
| `README.md` | Updated (replace) | `cin-checker\` |

**The easy way**

1. Extract `cin-checker-update.zip` into a separate folder.
2. Select everything inside it (the `src` folder, `index.html` and `README.md`).
3. Copy, then paste into your `cin-checker` folder.
4. When Windows asks, choose **Replace the files in the destination**. On a Mac, copy the files inside `src` into your existing `src`, because replacing the whole folder would delete the other files.

Then run:

```
npm test
```

You should see **62 passed**. After that, run `npm run dev` and try `AAB-1234U72900XX2015PTC123456`, which should show two results.

If you already downloaded the latest full `cin-checker.zip`, you have these changes and can skip this.

Attachment: cin-checker-update.zip — file content is not available in this export.

---

## You

yess okyy now i will upload this to github oky and then for upblish what we will do ?

---

## Claude

Publishing happens on **Vercel**, which is free for a personal project like this.

**First, when you upload to GitHub**

- Make the repository **Public**.
- If you're uploading through the website, click **uploading an existing file** and drag in the *contents* of `cin-checker`.
- **Don't upload `node_modules` or `dist`.**
- Check that `package.json` and `index.html` appear on the repo's front page, not inside another folder.

**Then publish on Vercel**

1. Go to [vercel.com](https://vercel.com) and sign up with **Continue with GitHub**. Choose the free **Hobby** plan.
2. Click **Add New → Project**.
3. Find your repository and click **Import**. If it isn't listed, allow Vercel to access it on GitHub.
4. Check that **Framework Preset** says **Vite** and leave the other settings as they are.
5. Click **Deploy** and wait for it to finish.

**Get the right link**

On the project's main page, copy the link under **Domains**, something like `https://cin-checker.vercel.app`. Don't send the longer link of an individual deployment, which may ask visitors to sign in.

Open your link in a private window and on your phone. If it loads without signing in, that's your **live link**.

**Later changes**

Upload the changed file to GitHub, and Vercel redeploys on its own. This is handy if you're asked to change something live in the interview.

**Before you submit**

Export this chat as Markdown, upload it into the `ai-chats` folder on GitHub, and open it there to check your messages appear in full. Then record your video.

---

## You

PS C:\Users\admin\OneDrive\Desktop\cin-checker> echo "# CIN_Checker" >> README.md
PS C:\Users\admin\OneDrive\Desktop\cin-checker> git init
Initialized empty Git repository in C:/Users/admin/OneDrive/Desktop/cin-checker/.git/
PS C:\Users\admin\OneDrive\Desktop\cin-checker> git add README.md
PS C:\Users\admin\OneDrive\Desktop\cin-checker> git commit -m "first commit"
[main (root-commit) 050710a] first commit
 1 file changed, 0 insertions(+), 0 deletions(-)
 create mode 100644 README.md
PS C:\Users\admin\OneDrive\Desktop\cin-checker> git branch -M main
PS C:\Users\admin\OneDrive\Desktop\cin-checker> git remote add origin https://github.com/SnehaRameshKawale/CIN_Checker.git
PS C:\Users\admin\OneDrive\Desktop\cin-checker> git push -u origin main
Enumerating objects: 3, done.
Counting objects: 100% (3/3), done.
Delta compression using up to 8 threads
Compressing objects: 100% (2/2), done.
Writing objects: 100% (3/3), 1.21 KiB | 1.21 MiB/s, done.
Total 3 (delta 0), reused 0 (delta 0), pack-reused 0 (from 0)
To https://github.com/SnehaRameshKawale/CIN_Checker.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.
PS C:\Users\admin\OneDrive\Desktop\cin-checker> git add .
warning: in the working copy of '.gitignore', LF will be replaced by CRLF the next time Git touches it
warning: in the working copy of 'ai-chats/README.md', LF will be replaced by CRLF the next time Git touches it
warning: in the working copy of 'index.html', LF will be replaced by CRLF the next time Git touches it
warning: in the working copy of 'package-lock.json', LF will be replaced by CRLF the next time Git touches it
warning: in the working copy of 'package.json', LF will be replaced by CRLF the next time Git touches it
warning: in the working copy of 'src/batch.ts', LF will be replaced by CRLF the next time Git touches it
warning: in the working copy of 'src/codes.ts', LF will be replaced by CRLF the next time Git touches it
warning: in the working copy of 'src/csv.ts', LF will be replaced by CRLF the next time Git touches it
warning: in the working copy of 'src/main.ts', LF will be replaced by CRLF the next time Git touches it
warning: in the working copy of 'src/parser.test.ts', LF will be replaced by CRLF the next time Git touches it
warning: in the working copy of 'src/parser.ts', LF will be replaced by CRLF the next time Git touches it
warning: in the working copy of 'src/split.test.ts', LF will be replaced by CRLF the next time Git touches it
warning: in the working copy of 'src/split.ts', LF will be replaced by CRLF the next time Git touches it
warning: in the working copy of 'src/style.css', LF will be replaced by CRLF the next time Git touches it
warning: in the working copy of 'tsconfig.json', LF will be replaced by CRLF the next time Git touches it
warning: in the working copy of 'vite.config.js', LF will be replaced by CRLF the next time Git touches it
PS C:\Users\admin\OneDrive\Desktop\cin-checker>   

only readme file is uplaoded

---

## Claude

Nothing is wrong. You ran `git add .` but haven't **committed** and **pushed** those files yet.

**1. Fix the README first**

The `echo` command in PowerShell probably added the line in a different text encoding, which can garble the file. Run:

```
notepad README.md
```

Delete the `# CIN_Checker` line at the very bottom (it may look spaced out or strange), then save and close.

**2. Commit and push everything**

```
git add .
git commit -m "Add CIN and LLPIN checker project"
git push
```

The `LF will be replaced by CRLF` messages are harmless. They're only about Windows line endings.

**3. Check on GitHub**

Refresh [your repository](https://github.com/SnehaRameshKawale/CIN_Checker). You should see `src`, `ai-chats`, `index.html`, `package.json` and the other files. `node_modules` shouldn't be there.

Once they're showing, import the repo on Vercel and click **Deploy**.

---

## You

Yes done

---

## Claude

Great. I couldn't open the repo from here, so check that `src` and `package.json` show on its front page. Then publish it:

1. Go to [vercel.com](https://vercel.com) and click **Continue with GitHub**, choosing the **Hobby** (free) plan if asked.
2. Click **Add New → Project**.
3. Click **Import** next to **CIN_Checker**. If it's not listed, allow Vercel to access that repository.
4. Check that **Framework Preset** shows **Vite**. Don't change anything else.
5. Click **Deploy** and wait for it to finish.
6. On the project's main page, copy the link under **Domains**.

Open that link in a private window, click **Try an example**, and then check it on your phone.

Send me the link once it's live. If the deploy fails, paste the error from the build log.

---

## You



![1798706264366\_image.png](assets/1380a0db-5f2f-4822-89f9-adf47fad09d7-files-0-1798706264366_image.webp)

---

## Claude

Your site is live. 🎉 You can ignore the "Vercel Expert" box at the bottom, as you don't need it.

**Get the right link**

Click **Continue to Project** and copy the address under **Domains**. That's the one to submit.

**Test it in a private window and on your phone**

Paste this:

```
L17110MH1973PLC019786 AAB-1234U72900XX2015PTC123456
```

You should see **3 results: 2 valid and 1 invalid**. It shouldn't ask you to sign in.

**Still to do before Saturday, 11:59 pm**

1. **AI chats:** export this chat as Markdown, put it in the `ai-chats` folder, then run:
   ```
   git add .
   git commit -m "Add AI chats"
   git push
   ```
   Open the file on GitHub and check your messages are there in full. If you used any other AI chat for this task, add it too. Include a share link as well.
2. **Video (about 5 minutes):** camera on, screen shared, no script. Show the site, trace one number from input to result, explain your choices, and show one AI mistake and how it was fixed.
3. **Submit:** send the live link, GitHub link, chats and video from the **Send your work** tab.

Before recording, would you like a short practice round? I can ask you the questions they're likely to ask, and you answer in your own words.

---

## You

what is link but

---

## Claude

The **link** is your website's address, which anyone can open to use your checker. You'll submit it as your "live link".

To get it from the screen in your screenshot:

1. Click **Continue to Project**.
2. Find **Domains**.
3. Copy the address shown there. It ends in `.vercel.app`.

I can't see your exact address in the screenshot. Once you've copied it, paste it into a private window to check that it opens without signing in, or send it to me here.

---

## You



![1798706358944\_image.png](assets/890a28bf-2861-4569-b642-60d1681e675b-files-0-1798706358944_image.webp)

---

## Claude

This is your live link, the first one under **Domains**:

**https://cin-checker-tawny.vercel.app**

Submit that one. The other two are for particular versions and may ask visitors to sign in.

Open it in a private window (`Ctrl + Shift + N` in Chrome), click **Try an example**, and check it on your phone too.

The status shows **Ready**, so the deployment worked. The yellow **2** beside Build Logs means there are two warnings. If you'd like me to check them, open **Build Logs** and send a screenshot.

---

## You

i can open it any time right ?

---

## Claude

Yes, you can open it any time, from any device with internet, even when your computer is off. Others can open it too.

It should stay online as long as you don't delete the Vercel project or your account, and you stay within the free plan's limits and rules. A small project like this is unlikely to come near the limits.

If you push changes to GitHub, the same link shows the new version once Vercel finishes redeploying.

---

## You

oky now what are the remaing things ?

---

## Claude

Your site and code are online. This is what's left:

- [ ] **Test the live link** in a private window and on your phone.
- [ ] **Record your video** (about 5 minutes, 10 at most): camera on, screen shared, no script.
- [ ] **Export your AI chats** as Markdown with a chat-export browser extension. Include this one and any others you used for the task.
- [ ] **Create a share link** for each chat.
- [ ] **Add the chats to GitHub.** Put the `.md` files in `ai-chats`, then run:
  ```
  git add .
  git commit -m "Add AI chats"
  git push
  ```
- [ ] **Submit** from the **Send your work** tab: the live link, GitHub link, chat share links and video.

**Your links**

- Live: https://cin-checker-tawny.vercel.app
- Code: https://github.com/SnehaRameshKawale/CIN_Checker

Export the chat **after** you've finished asking me things, so it's complete. The deadline is **Saturday, 2 January, 11:59 pm IST**, but try to submit earlier in case an upload is slow.

The video will probably take the most preparation. Do you want to practise the likely questions now?

---

## You

okay these are the only reming things right ??

---

## Claude

Yes, for the submission those are all. You need to send four things:

1. **Live link** (ready)
2. **GitHub link** (ready)
3. **AI chats:** share links, plus the `.md` files in `ai-chats` (pending)
4. **Video** (pending)

The project won't be reviewed without the chats and the video, so don't miss either. If you're shortlisted, there's also a 30-minute live round where you'll change something on your page.
