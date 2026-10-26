---
title: "Eviction Early Warning and Proactive Triage System"
code: PHL
index: 7
date: "2025-12"
role: "ML Engineer, Full-Stack Developer"
team:
  - { name: "Angel Rutherford" }
  - { name: "Ixchel Ramirez" }
client: "Philadelphia Office of Homeless Services, Fair Housing Commission"
skills: [html-css-javascript, machine-learning, python, r]
keywords: ["Dashboard", "Email Integration", "Fairlearn", "FastAPI", "Lob", "MapLibre", "Negative Binomial", "Pinia", "Poisson", "Practical Applications", "Predictive Modeling", "Risk Assessment", "SendGrid", "Urban Analytics", "Vue.js", "WeasyPrint", "Workflow Improvement", "Algorithmic Fairness", "Civic Tech", "Full-Stack Development", "Housing Justice", "Spatial Econometrics", "Spatial Lag", "spdep", "TypeScript"]
links:
  - { label: "Dashboard", href: "https://tess-vu.github.io/eviction-warning/" }
  - { label: "GitHub", href: "https://github.com/tess-vu/eviction-warning" }
lat: 39.953676698751416
lon: -75.19877431476016
contourSource: philadelphia
summary: "Discrete predictive modeling and full-stack triage platform for eviction risk assessment to equitably direct municipal housing aid."
summaryVi: "Nền tảng full-stack dùng mô hình dự báo rời rạc để đánh giá nguy cơ người thuê nhà bị buộc phải dọn đi. Dựa trên mức độ rủi ro, hệ thống xếp thứ tự ưu tiên cho từng trường hợp để giúp thành phố phân bổ nguồn hỗ trợ nhà ở một cách công bằng."
cover: "https://framerusercontent.com/images/wM7f5TjaW5JsXFhhdiBoEByVs.png"
media:
  - { src: "https://framerusercontent.com/images/Smu28xfxBA2PdPIuDSm5a7WibbM.png", alt: "" }
  - { src: "https://framerusercontent.com/images/6MYdmV3Iy7EmPx8ga7ygAK0k.png", alt: "" }
  - { src: "https://framerusercontent.com/images/wM7f5TjaW5JsXFhhdiBoEByVs.png", alt: "" }
  - { src: "https://framerusercontent.com/images/LsxkDJFHDd81cbFfzRqBB0R0s.png", alt: "" }
  - { src: "https://framerusercontent.com/images/8TRhzReN874Tkh3ClvpV9ageVo.png", alt: "" }
  - { src: "https://framerusercontent.com/images/WBKyOQA7aUU7wUZjEwptf68dBaU.png", alt: "" }
  - { src: "https://framerusercontent.com/images/Bg2ui9OrD6YgqEiYExKLhwEaM.png", alt: "" }
  - { src: "https://framerusercontent.com/images/FVONgHex7nNnK0u6G1j7Ojwki0.png", alt: "" }
  - { src: "https://framerusercontent.com/images/wjl3bgOPM4WkdEa5AIdEr7JGwE.png", alt: "" }
  - { src: "https://framerusercontent.com/images/GXkMs7bdmdcelkNQnze18IsYg.png", alt: "" }
---

Eviction is a cause and consequence of poverty that destabilizes entire neighborhoods. Municipal responses to housing instability are typically reactive where deploying legal aid and rental assistance comes only after filing volumes escalate into a crisis. This project was built for the Philadelphia Office of Homeless Services and the Fair Housing Commission with the concept of transitioning city planning from reactive crisis management to proactive intervention. The system combines an R statistical modeling pipeline with a Python and Vue.js operational stack to forecast monthly eviction filings at the census tract level, allowing staff to direct aid before court dates occur.
<br><br>

***
<br>

## **Data Engineering and Spatial Econometrics**
<br>

The modeling panel spans January 2020 through November 2025, fusing monthly and weekly court filing records and landlord claim amounts from the Eviction Lab with municipal Real Estate Tax Balances, neighborhood and census tract boundaries from OpenDataPhilly, and 2023 American Community Survey (ACS) 5-year socioeconomic indicators retrieved via `tidycensus`.

- **Distribution Diagnostics and Privacy Constraints:** Exploratory analysis showed that weekly filings are too zero-inflated for standard parametric count models, whereas monthly tract counts (37% zeros, variance far exceeding the mean) fit a Negative Binomial framework (`MASS::glm.nb`). Sealed records where GEOIDs are suppressed by the court for privacy protection were audited separately before spatial filtering. In addition, claim severity analysis revealed that 3% of landlord claims fall below $1,000 (reflecting late fees or subsidized rent), 6% align with median market rents, and 14% represent at least six months of arrears accumulated during pandemic court backlogs.
- **Temporal Lags and Spatial Spillover:** To prevent data leakage, temporal momentum is modeled strictly from past values using a 3-month rolling average of lagged filings (t-1, t-2, and t-3, capped at 20) alongside inactivity flags (`was_zero_last_month` and `consecutive_zeros`). Because housing instability clusters geographically across North, Upper North, and West Philadelphia, a Queen contiguity spatial weights matrix (`spdep`) was constructed across tracts (averaging 5.8 neighbors per tract) to compute a 1-month lagged spatial lag of neighbor filings (`spatial_lag_filings`).
- **Landlord Tax Stress and Collinearity Filtering:** True landlord tax delinquency was isolated by filtering out 8 marginal current-year overdue records to retain only properties carrying prior-year tax penalties. Pairwise correlation screening guided feature selection, retaining `delinquent_prop_count` over logged tax balances and `poverty_rate` over logged median income to avoid multicollinearity while preserving theoretical interpretability.
- **Capping and Crisis Flagging:** Single-building mass displacement events (up to 694 filings in a single tract) distort regression coefficients. The training target variable is capped at 20 filings (the 99.75th percentile) and paired with a binary `is_extreme_spike` indicator, while all test evaluations are run against raw, uncapped filing counts.
<br><br>

***
<br>

## **Model Specifications and Key Drivers**
<br>

Four progressive Negative Binomial specifications were trained on historical data from January 2020 through December 2023 and evaluated on an out-of-time test holdout from January 2024 through November 2025:

- **Model 1 (Baseline):** 3-month lagged rolling average (`filings_ma3`), policy moratorium indicator (`moratorium_active`, March 2020 to September 2021), monthly fixed effects, and the `is_extreme_spike` flag.
- **Model 2 (Actionable):** Adds the 1-month lagged spatial lag (`spatial_lag_filings`) and delinquent property counts (`delinquent_prop_count`).
- **Model 3 (Structural + ACS):** Incorporates neighborhood fixed effects (referenced to East Falls), tract racial majority, renter share (`pct_renter`), severe rent burden (renters paying 35% or more of income on rent), poverty rate, and single-mother household share (`pct_single_mother`).
- **Model 4 (Policy Interactions):** Tests interaction terms between racial majority and moratorium status (`racial_majority * moratorium_active`).

While Model 4 achieved the lowest AIC and confirmed that moratorium protections varied across racial groups, **Model 3 (+ ACS)** was selected for operational deployment due to its lower test error and cleaner interpretability for municipal staff. Incidence Rate Ratios (IRRs) from Model 3 highlight the primary structural drivers of eviction filings:
- **Temporal Momentum (`filings_ma3`):** Each 1-unit increase in the 3-month rolling average increases expected current filings by **11.4%** (IRR = 1.114), confirming strong month-to-month persistence.
- **Policy Suppression (`moratorium_active`):** Active moratorium months reduced expected filings by **51.7%** (IRR = 0.483) compared to non-moratorium periods.
- **Mass Displacement History (`is_extreme_spike`):** Tracts with a history of extreme filing spikes face a baseline filing rate nearly six times higher (**+480.8%**, IRR = 5.808).
- **Localized Sub-Markets:** Neighborhood fixed effects capture localized housing pressures, such as Academy Gardens experiencing **59.8%** higher expected filings than the East Falls baseline.
<br><br>

***
<br>

## **Validation, Risk Quintiles, and Equity Auditing**
<br>

Across the 2024 to 2025 out-of-time test period, Model 3 achieved a Test Mean Absolute Error (MAE) of **1.77 filings** (reported as 1.48 in early capped prototypes) with a test correlation of **0.57**, confirming that the model generalizes to future periods with minimal degradation. Grouping predictions into five risk quintiles validated that the "Highest Risk" tier captures the overwhelming majority of observed displacement, led by extreme concentration where the top 20 census tracts account for **16.6%** of all citywide filings.

Programmatic fairness auditing was conducted in R and Python (`fairlearn.metrics.MetricFrame` and `scikit-learn`) across racial majority groups:
- **Structural Disparities:** Black-majority tracts account for **51.9%** of all eviction filings despite representing a smaller share of city tracts, whereas White-majority tracts account for **22.1%** of filings across **36.0%** of tracts.
- **Group Error and Calibration:** Mirroring real-world volatility in historically disinvested neighborhoods, the model exhibits a higher MAE in Black-majority tracts (2.22 vs. 1.57 in Hispanic-majority and 1.31 in White-majority tracts). The Python audit pipeline (`python.fairness.audit`) enforces two automated checks on every run: it flags a failure if the maximum group MAE gap (`equity_gap_mae`) exceeds **1.5** or if mean signed bias (`predicted - observed`) drops below **-1.0** in Black or Hispanic tracts, preventing systematic under-prediction of vulnerable communities.
<br><br>

***
<br>

## **Full-Stack Triage Platform and Outreach Pipeline**
<br>

To operationalize Model 3 (`NB-v1.0`) for monthly municipal workflows, the R output (`model_predictions.csv`) feeds into a full-stack Python and Vue.js application that assigns tracts into four actionable intervention tiers based on predicted monthly filings: **Deploy Canvassers** (≥ 12 filings), **Direct Mail** (8–11.9 filings), **Legal Aid Pop-Up** (5–7.9 filings), and **Monitor** (< 5 filings).

- **FastAPI Backend and Serverless Export:** A Python service (`FastAPI`, `Uvicorn`, `Pydantic`) exposes endpoints for ranked tract tables (`/api/tracts`), group fairness metrics (`/api/equity`), available forecast months (`/api/months`), and system health (`/health`) with `lru_cache` file-modification tracking. A static export utility (`python.export_static`) pre-computes JSON payloads across all 23 test months (2024-01 to 2025-11) and Top-N filters (10, 25, 50, and 100 tracts) so the dashboard can run serverless on GitHub Pages.
- **Interactive Vue 3 and MapLibre Dashboard:** Built with Vue 3, TypeScript, Vite, Pinia, and MapLibre GL using City of Philadelphia design tokens, the frontend displays a 4-card KPI strip, a 5-quintile choropleth risk map, a filterable Top-N tract triage table with spatial lag and tax stress badges, and a live equity monitoring banner.
- **Automated Executive Briefs (`WeasyPrint`):** The `/api/brief` endpoint compiles a multi-page monthly triage PDF (`brief.html` via `Jinja2` and `WeasyPrint`) containing system KPIs, the percentage of critical tracts overlapping above-median landlord tax delinquency, ranked tract tables, and equity audit tables.
- **Opt-In Resident Notification Pipeline (`SendGrid` and `Lob`):** Triggered via `/api/campaign` (`BackgroundTasks`), the outreach module (`python.mail.campaign`) cross-references critical-risk tracts (> 12 predicted filings) against validated, opted-in resident records (`subscribers.py`). It dispatches tailored HTML emails via `SendGrid` and physical "Know Your Rights" letters via `Lob` (with dry-run and local JSONL mock logging modes), connecting tenants to Emergency Rental Assistance, the Tenant Hotline, and Right to Counsel legal representation before court filings occur.
<br><br>

***
<br>

## **Operational Governance and Ethical Safeguards**
<br>

Predictive systems in housing governance carry the risk of reinforcing structural harm if misapplied, so prominent safeguard notices are hardcoded across the Vue dashboard, the generated PDF briefs, and the resident outreach templates: this system is built strictly for proactive resource allocation (canvassing, legal aid clinics, and rental assistance) and is explicitly prohibited from use in automated decision-making, tenant screening, or punitive enforcement. Notably, resident notifications never expose a household's or tract's numerical risk score, communicating only that extra city support and free legal resources are available in their neighborhood that month. However, much research suggests that despite these warnings, predictive systems can still be misused if staff are not trained in ethical governance, and even then individuals may misinterpret or weaponize the outputs, or over-rely on predictions without checking them. One can dictate, not guarantee, how a tool is meant to be used throughout its design and upon its release, but how it is actually used by in practice may diverge from its designers' intentions.