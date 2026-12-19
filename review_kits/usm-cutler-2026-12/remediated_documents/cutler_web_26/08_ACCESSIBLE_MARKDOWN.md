# Maine MDS RUG-III Codes (Model Version 5.20 ME for MDS 3.0)

## 1. Maine MDS RUG-III Codes and Weights (Model Version 5.20 ME)

Complete RUG-III Model Version 5.20 ME classification table for MDS 3.0 (dated 11/03/2010), covering all 45 codes across Rehabilitation, Extensive Services, Special Care, Clinically Complex, Impaired Cognition, Behavior Problems, Reduced Physical Function, and Default (`BC1`).

| RUG-III Code | Category and Qualifiers | ADL Index | End Splits | Maine Weight |
| --- | --- | --- | --- | --- |
| `RUC` | Ultra High Rehabilitation (720+ min/wk, 1 disc 5d + 2nd disc 3d) | 16-18 | Not Used | 1.986 |
| `RUB` | Ultra High Rehabilitation | 9-15 | Not Used | 1.426 |
| `RUA` | Ultra High Rehabilitation | 4-8 | Not Used | 1.165 |
| `RVC` | Very High Rehabilitation (500+ min/wk, 1 disc 5d) | 16-18 | Not Used | 1.756 |
| `RVB` | Very High Rehabilitation | 9-15 | Not Used | 1.562 |
| `RVA` | Very High Rehabilitation | 4-8 | Not Used | 1.217 |
| `RHC` | High Rehabilitation (325+ min/wk, 1 disc 5d) | 13-18 | Not Used | 1.897 |
| `RHB` | High Rehabilitation | 8-12 | Not Used | 1.559 |
| `RHA` | High Rehabilitation | 4-7 | Not Used | 1.260 |
| `RMC` | Medium Rehabilitation (150+ min/wk, 5+ days across therapies) | 15-18 | Not Used | 2.051 |
| `RMB` | Medium Rehabilitation | 8-14 | Not Used | 1.635 |
| `RMA` | Medium Rehabilitation | 4-7 | Not Used | 1.411 |
| `RLB` | Low Rehabilitation (45+ min/wk, 3+ days, 2+ nursing rehab 6+ days) | 14-18 | Not Used | 1.829 |
| `RLA` | Low Rehabilitation | 4-13 | Not Used | 1.256 |
| `SE3` | Extensive Services (IV feeding/meds, suctioning, trach, ventilator; or Maine-only TBI I5500; ADL >= 7) | 7-18 (TBI 15-18) | Count of other categories + IV meds + IV feeding (or TBI) | 2.484 |
| `SE2` | Extensive Services | 7-18 (TBI 10-14) | Count of other categories + IV meds + IV feeding (or TBI) | 2.057 |
| `SE1` | Extensive Services | 7-18 (TBI 7-9) | Count of other categories + IV meds + IV feeding (or TBI) | 1.910 |
| `SSC` | Special Care (Extensive w/ ADL <= 6, or CP/MS/Quad w/ ADL >= 10, RT 7d, Aphasia+tube, radiation, ulcers*, surgical wounds/open lesions, fever+complication; ADL >= 7) | 17-18 | Not Used | 1.841 |
| `SSB` | Special Care | 15-16 | Not Used | 1.709 |
| `SSA` | Special Care | 4-14 | Not Used | 1.511 |
| `CC2` | Clinically Complex (Special Care w/ ADL <= 6, or burns, coma**, septicemia, pneumonia, foot lesion+dressing, internal bleeding, dehydration, tube feeding, oxygen, transfusions, hemiplegia w/ ADL >= 10, chemo, dialysis, MD visits/orders, diabetes+injections) | 17-18D | Signs of Depression*** | 1.826 |
| `CC1` | Clinically Complex | 17-18 | No Signs | 1.663 |
| `CB2` | Clinically Complex | 12-16D | Signs of Depression*** | 1.503 |
| `CB1` | Clinically Complex | 12-16 | No Signs | 1.389 |
| `CA2` | Clinically Complex | 4-11D | Signs of Depression*** | 1.331 |
| `CA1` | Clinically Complex | 4-11 | No Signs | 1.149 |
| `IB2` | Impaired Cognition (BIMS <= 9 or CPS****; ADL <= 10) | 6-10 | 2+ nursing rehab services 6+ days/week | 1.199 |
| `IB1` | Impaired Cognition | 6-10 | Less nursing rehab | 1.152 |
| `IA2` | Impaired Cognition | 4-5 | 2+ nursing rehab services 6+ days/week | 0.945 |
| `IA1` | Impaired Cognition | 4-5 | Less nursing rehab | 0.888 |
| `BB2` | Behavior Problems (Wandering, abuse, inappropriate behavior, resists care 4+ days/wk, or hallucinations/delusions; ADL <= 10) | 6-10 | 2+ nursing rehab services 6+ days/week | 1.180 |
| `BB1` | Behavior Problems | 6-10 | Less nursing rehab | 1.123 |
| `BA2` | Behavior Problems | 4-5 | 2+ nursing rehab services 6+ days/week | 0.905 |
| `BA1` | Behavior Problems | 4-5 | Less nursing rehab | 0.759 |
| `PE2` | Reduced Physical Function (Nursing rehab O0500A-J + scheduled toileting H0200C/H0500) | 16-18 | 2+ nursing rehab services 6+ days/week | 1.454 |
| `PE1` | Reduced Physical Function | 16-18 | Less nursing rehab | 1.421 |
| `PD2` | Reduced Physical Function | 11-15 | 2+ nursing rehab services 6+ days/week | 1.323 |
| `PD1` | Reduced Physical Function | 11-15 | Less nursing rehab | 1.281 |
| `PC2` | Reduced Physical Function | 9-10 | 2+ nursing rehab services 6+ days/week | 1.219 |
| `PC1` | Reduced Physical Function | 9-10 | Less nursing rehab | 1.088 |
| `PB2` | Reduced Physical Function | 6-8 | 2+ nursing rehab services 6+ days/week | 0.833 |
| `PB1` | Reduced Physical Function | 6-8 | Less nursing rehab | 0.854 |
| `PA2` | Reduced Physical Function | 4-5 | 2+ nursing rehab services 6+ days/week | 0.776 |
| `PA1` | Reduced Physical Function | 4-5 | Less nursing rehab | 0.749 |
| `BC1` | Default: Not Classified | n/a | Default | 0.749 |

## 2. MDS 2.0 to MDS 3.0 Crosswalk Notes and Scoring Formulas

- *** Pressure Ulcer Crosswalk:** Venous/arterial ulcers (`M1030`) are added to Stage 1 ulcers (`M0300A`), and unstageable slough/eschar ulcers (`M0300F1`) are added to Stage 4 ulcers (`M0300D1`) to crosswalk MDS 2.0 items `M1a`–`M1d`.
- **** Time Awake Crosswalk:** MDS 3.0 has no direct equivalents to MDS 2.0 `N1a`–`N1c`; these are set to `0` to align with Coma (`B0100`).
- ***** Depression Calculation via PHQ (Resident Interview `D0200A-I` or Staff Assessment `D0500A-J`):** Sum non-missing column 2 symptom frequency values. If 0 items are missing, use the raw sum; if 1 item is missing, multiply by nine eighths equals 1.125; if 2 items are missing, multiply by nine sevenths almost equals 1.286; if is greater than or equal to 3 items are missing, skip resident interview to staff assessment (or mark not depressed if both have is greater than or equal to 3 missing). A resident is classified as depressed when adjusted PHQ score is greater than or equal to 10.
- ****** Cognitive Performance Scale (CPS) via BIMS:** Sum `C0200`, `C0300A-C`, and `C0400A-C`; if total is less than or equal to 9, the resident is cognitively impaired. If any BIMS item is missing, compute CPS (1 to 6) from coma (`B0100`), decision making (`C1000`), making self understood (`B0700`), short-term memory (`C0700`), and eating self-performance (`G0110H1`).
