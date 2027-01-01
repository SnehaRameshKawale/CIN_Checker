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
