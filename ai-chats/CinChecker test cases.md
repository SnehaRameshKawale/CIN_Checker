# CinChecker test cases

## You

hey now for vieod creation of cinchcker can you give me test cases for testing pupose

---

## Claude

I've assumed your **CinChecker validates Indian company CINs** (Corporate Identification Numbers). These are dummy values for testing format checks.

| # | Scenario | Input | Expected result |
|---|---|---|---|
| 1 | Valid private company | `U72200KA2015PTC123456` | Valid |
| 2 | Valid listed public company | `L99999MH2000PLC999999` | Valid |
| 3 | Lowercase input | `u72200ka2015ptc123456` | Valid (auto-capitalised) |
| 4 | Spaces before and after | `  U72200KA2015PTC123456  ` | Valid (spaces trimmed) |
| 5 | Empty input | *(blank)* | "Please enter a CIN" |
| 6 | Too short (20 characters) | `U72200KA2015PTC12345` | Invalid length |
| 7 | Too long (22 characters) | `U72200KA2015PTC1234567` | Invalid length |
| 8 | Wrong first letter | `X72200KA2015PTC123456` | Must start with L or U |
| 9 | Letter in industry code | `U72A00KA2015PTC123456` | Invalid industry code |
| 10 | Unknown state code | `U72200ZZ2015PTC123456` | Invalid state code |
| 11 | Future year | `U72200KA2027PTC123456` | Invalid year |
| 12 | Unknown company type | `U72200KA2015XYZ123456` | Invalid company type |
| 13 | Letter in registration number | `U72200KA2015PTC12A456` | Invalid registration number |
| 14 | Special character | `U72200-KA2015PTC12345` | Invalid characters |

**For the video**, a short flow is enough: show case 1 (success), then 6, 10 and 11 (different errors), then 3 (handles messy input).

The expected messages are suggestions, so match them to what your app actually shows, and run each case once before recording. If your checker also looks up real company records, cases 1–4 may show "not found". For the success shot, use a real CIN you're allowed to display, such as your own company's.

If CinChecker checks something else, tell me what it takes as input and I'll redo the cases.

---

## You

also give llpin examples

---

## Claude

LLPIN (LLP Identification Number) is **3 letters, a hyphen, then 4 digits**, such as `AAB-1234`.

| # | Scenario | Input | Expected result |
|---|---|---|---|
| 1 | Valid LLPIN | `AAB-1234` | Valid |
| 2 | Another valid one | `ACA-9876` | Valid |
| 3 | Lowercase input | `aab-1234` | Valid (auto-capitalised) |
| 4 | Spaces before and after | `  AAB-1234  ` | Valid (spaces trimmed) |
| 5 | Missing hyphen | `AAB1234` | Invalid format (or auto-add it, if your app does that) |
| 6 | Only 2 letters | `AB-1234` | Invalid format |
| 7 | Only 3 digits | `AAB-123` | Invalid format |
| 8 | 5 digits | `AAB-12345` | Invalid format |
| 9 | Number in letter part | `A1B-1234` | Invalid format |
| 10 | Letter in number part | `AAB-12C4` | Invalid format |
| 11 | Wrong separator | `AAB/1234` | Invalid format |

These are made-up values that may match real LLPs, so a live lookup could return an actual record. Check what appears on screen before recording.

**One fix to the CIN list:** now that it's 2027, case 11 is no longer a future year. Use `U72200KA2028PTC123456` instead.
