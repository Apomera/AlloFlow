# Maine Residential Care PNMI RUG Group Model (RCA-RUG Classification and Weights)

## 1. RCA-RUG Classification Tree

| Group | ADL Splits | Qualifying MDS-RCA Clinical Indicators |
| --- | --- | --- |
| Impaired Cognition | 0–11; 12–14; 15–28 | Severely Impaired Decision Making (`B3 = 3`). |
| Clinically Complex | 0–1; 2–6; 7–11; 12–28 | Any of the following 14 conditions: ulcers due to any cause (`M2a, M2b, M2c, or M2d > 0`); quadriplegia (`I1z`); burns (`M1b`); multiple sclerosis (`I1w`); radiation/chemotherapy (`P1aa`); hemiplegia/hemiparesis (`I1v`); 4 or more physician order changes (`P10 >= 4`); aphasia (`I1r`); explicit terminal prognosis (`I1ww`); monitoring for acute conditions (`P3a` or `P3b` in `{1, 2, 3}`); oxygen (`P1ab`); respiratory therapy is greater than or equal to 5 days/week (`P1bda >= 5`); cerebral palsy (`I1s`); diabetics receiving daily injections (`I1a = 1` and `O4ag = 7`). |
| Behavioral Health | 0–4; 5–15; 16–28 | Two or more indicators of depression, anxiety, or sad mood (count of `E1a`–`E1r > 0` is is greater than or equal to 2); OR three or more mood/behavior/cognitive intervention programs (`P2a`–`P2j` checked is greater than or equal to 3); OR delusions (`J1e`) or hallucinations (`J1f`). |
| Physical | 0–3; 4–7; 8–10; 11–28 | Residents not qualifying for Impaired Cognition, Clinically Complex, or Behavioral Health. |
| Not Classifiable | n/a | MDS-RCA assessment RUG items contain invalid or missing data. |

## 2. RCA-RUG ADL Score Calculation

**Directions:** (1) Refer to the MDS-RCA Section G Self-Performance Scores (Column A); (2) Recode any `8` ("Did not occur") to `4`; (3) Sum all 7 items to obtain the Total ADL Score (range 0 to 28).

| MDS-RCA Item | Activity of Daily Living | Score Range (After Recoding) |
| --- | --- | --- |
| `G1aa` | Bed Mobility | 0–4 |
| `G1ba` | Transfer | 0–4 |
| `G1ca` | Locomotion | 0–4 |
| `G1da` | Dressing | 0–4 |
| `G1ea` | Eating | 0–4 |
| `G1fa` | Toilet Use | 0–4 |
| `G1ga` | Personal Hygiene | 0–4 |
| TOTAL | Sum of all 7 Section G items | 0–28 |

## 3. MaineCare RCF Resource Group Weights and Payment Facts

| Group | Order | Short Description | MaineCare Weight |
| --- | --- | --- | --- |
| IC1 | 1 | Impaired 15–28 | 2.250 |
| IB1 | 2 | Impaired 12–14 | 1.568 |
| IA1 | 3 | Impaired 0–11 | 1.144 |
| CD1 | 4 | Complex 12–28 | 1.944 |
| CC1 | 5 | Complex 7–11 | 1.593 |
| CB1 | 6 | Complex 2–6 | 1.205 |
| CA1 | 7 | Complex 0–1 | 0.938 |
| MC1 | 8 | Behavioral Health 16–28 | 1.916 |
| MB1 | 9 | Behavioral Health 5–15 | 1.377 |
| MA1 | 10 | Behavioral Health 0–4 | 0.980 |
| PD1 | 11 | Physical 11–28 | 1.418 |
| PC1 | 12 | Physical 8–10 | 1.019 |
| PB1 | 13 | Physical 4–7 | 1.004 |
| PA1 | 14 | Physical 0–3 | 0.731 |
| BC1 | 15 | Not Classified | 0.731 |

**MaineCare Payment Facts:** MaineCare residents are included in the rate-setting case mix index calculation (determined by checking MDS-RCA item `A8a`, MaineCare/state assistance, as of assessment date `A5`). Payment rosters are generated twice per year using the most recent assessments on **March 15** and **September 15**. Roster questions can be directed to **Catherine Gunn**, Muskie School of Public Service, at [207-780-5576](tel:+12077805576).
