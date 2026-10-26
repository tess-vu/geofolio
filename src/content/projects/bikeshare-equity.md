---
title: "Spatiotemporal Bikeshare Demand Forecasting: An Equity Audit"
code: PHL
index: 10
date: "2025-11"
role: "Applied Data Scientist, Researcher"
skills: [r, machine-learning]
keywords: ["Negative Binomial", "Poisson", "Panel Data", "Predictive Modeling", "Polychronicity", "Regression", "Sociotemporal", "Spatiotemporal", "Algorithmic Fairness", "Autoregressive Lags", "Equity Audit", "Fixed Effects", "GLM", "Micro-Mobility", "OLS", "OSF Pre-Registration", "Time Series"]
links:
  - { label: "GitHub", href: "https://github.com/tess-vu/spatiotemporal-bikeshare-prediction" }
lat: 39.95252033987354
lon: -75.16388027051171
contourSource: philadelphia
summary: "Pre-registered algorithmic equity audit introducing sociotemporal polychronic interaction terms to Philadelphia Indego bikeshare demand forecasting, revealing how standard models prioritize majority-white neighborhoods and how culturally-informed features redistribute predictive accuracy."
summaryVi: "Để đánh giá tính công bằng của thuật toán theo đề cương đã đăng ký trước, nghiên cứu bổ sung các biến tương tác vào mô hình dự báo nhu cầu sử dụng xe đạp công cộng Indego ở Philadelphia. Các biến này phản ánh những nhịp sinh hoạt đan xen trong từng cộng đồng. Kết quả cho thấy các mô hình thông dụng ưu tiên những khu có đa số cư dân là người da trắng. Nghiên cứu cũng chỉ ra độ chính xác của dự báo thay đổi ra sao giữa các khu khi đưa yếu tố văn hóa vào mô hình."
cover: "https://framerusercontent.com/images/RD5eBk8jkVfFNxEWEuQBPWmUBU.png"
media:
  - { src: "https://framerusercontent.com/images/pINNPOs5sNbFHMLhOFlpFDiDxLU.png", alt: "" }
  - { src: "https://framerusercontent.com/images/gaa5EM4FkdqVGiCtGQGFGGRytBA.png", alt: "" }
  - { src: "https://framerusercontent.com/images/UPlxYepWvFygwENHPKIPP2tCtM0.png", alt: "" }
  - { src: "https://framerusercontent.com/images/Os4tyCnsbPMzfK4FXe3uMNyD5w.png", alt: "" }
  - { src: "https://framerusercontent.com/images/ADJssZl70zp1px7oxJi6iFF86T0.png", alt: "" }
  - { src: "https://framerusercontent.com/images/LpnPdqYamSTIncTDWdOPtcnthxc.png", alt: "" }
  - { src: "https://framerusercontent.com/images/XttrEcRLWHz1sS9VoBNMRCooh3A.png", alt: "" }
  - { src: "https://framerusercontent.com/images/zH9ZqWtymIvSRj97Jc8UZUP0AR8.png", alt: "" }
  - { src: "https://framerusercontent.com/images/W2FY8gm4iU1FY8gmlvc1PsG3ODM.png", alt: "" }
  - { src: "https://framerusercontent.com/images/Kf4tUIbcRGITieLiEKp39zmRz5s.png", alt: "" }
  - { src: "https://framerusercontent.com/images/YzkkgY661uWgeOEB5zYg1ReZlxw.png", alt: "" }
---

This is an equity audit study, not a prediction optimization project.

This research critically examines whether standard bikeshare demand forecasting models systematically underperform in historically underserved neighborhoods. Rather than treating racial demographics as a means to "improve" prediction, they are used as a diagnostic lens to reveal structural inequities embedded in conventional modeling approaches that embody the techno-benevolent narrative that algorithms merely need better data to be fair.

Standard spatiotemporal demand models for urban mobility systems optimize aggregate prediction accuracy, implicitly prioritizing neighborhoods where most stations are located, which are typically whiter and wealthier areas. This considers Robert Levine's distinction between monochronic (clock-regulated) and polychronic (event-regulated) time, Michael Hanchard's concept of racial time, and Ruha Benjamin's critique of technological benevolence, and introduces sociotemporal polychronic interaction terms into bikeshare demand forecasting. Using complete 2024 trip records from Philadelphia's Indego system alongside 2025 Q1 comparison panels, the analysis tests whether temporal autocorrelation varies systematically with neighborhood racial composition and evaluates whose demand is actually being predicted accurately.
<br><br>

***
<br>

## **Data Engineering and Spatiotemporal Panel Construction**
<br>

The study constructs a balanced 30-minute space-time panel across Philadelphia's Indego network (alongside a parallel 60-minute hourly comparison pipeline) by fusing multi-quarter trip logs, airport weather records, and census tract socio-demographics in R (`tidyverse`, `sf`, `lubridate`, `zoo`, `tidycensus`, `tigris`).
*   **Indego Trip Aggregation:** Processed over 1.12 million full-year 2024 Indego trips across all four quarters (201,134 in Q1, 386,542 in Q2, 371,891 in Q3, and 167,225 in Q4) as well as 2025 Q1 trips. Raw records were filtered for positive duration and Philadelphia bounding-box coordinates and aggregated into a complete space-time grid via `expand.grid`, filling zero-trip intervals to capture true inactivity across 48 daily 30-minute time slots.
*   **Sub-Hourly Weather Interpolation:** Ingested hourly Automated Surface Observing System (ASOS) observations from Philadelphia International Airport (PHL) via the Iowa Environmental Mesonet. Linearly interpolated temperature, dew point, humidity, wind speed, visibility, and apparent temperature (`zoo::na.approx`), then expanded and forward-filled observations onto the 30-minute grid.
*   **Demographic Spatial Linkage:** Retrieved 2019 to 2023 5-year American Community Survey (ACS) tract estimates across Philadelphia County (`EPSG:4326`), cleaning negative ACS placeholder values and spatially joining (`sf::st_join`) station coordinates to residential census tracts (235 matched stations in the pre-registered full-year panel) to attach percent non-white (`pct_poc`), median household income (`med_inc`), public transit commute share (`pct_public_commute`), bachelor's attainment, and zero-vehicle household rates.
*   **Autoregressive Lags and Operational Regimes:** Engineered station-grouped autoregressive lags from 30 minutes (`lag_30min`) through 12 hours (`lag_12hr`), a 24-hour diurnal lag (`lag_1day`), and a 7-day rolling average (`avg_7day`, 336 30-minute intervals). Added operational indicators for severe cold (`is_too_cold`, below 40 degrees Fahrenheit in the full-year study and 37 degrees Fahrenheit in Q4 tuning), temporal trend (`days_since_oct1`), and time-of-day blocks (`is_morning` 7:00 to 9:00, `is_mid_day` 10:00 to 15:00, `is_evening` 19:00 to 23:00, and `rush_hour`).
<br><br>

***
<br>

## **Hierarchical Model Specifications and Polychronic Interactions**
<br>

To isolate the diagnostic contribution of demographic-temporal heterogeneity without confounding it with weather or routine scheduling adjustments, models were evaluated using an out-of-time forward validation split (training on the first 80% of weeks in each quarter and testing on the final 20%, such as splitting at ISO Week 49 in Q4 and Week 10 in Q1).
*   **Baseline Progression (Q4 2024 vs. Q1 2025):** Initial explorations benchmarked five progressive OLS specifications (`Model 1` Time/Weather through `Model 5` adding lags, demographics as static intercept shifters, station fixed effects, and `rush_hour * is_weekend` interactions) alongside a log-link Poisson GLM (`glm(family = poisson)`). In Q4 2024, adding temporal lags and operational/polychronic interactions improved out-of-sample MAE by **9.51%** on the 30-minute panel (and **4.51%** on the 60-minute panel), reaching an operational error of roughly 0.22 to 0.23 trips per 30-minute interval.
*   **Pre-Registered Three-Tier Hierarchy (Full-Year 2024):** The formal audit structured predictors into three nested specifications across all four quarters of 2024:
    *   **Model A (Baseline):** Hour-of-day, day-of-week, temperature, precipitation, and temporal lags (k ∈ {30min, 1hr, 1.5hr, 2hr, 2.5hr, 3hr, 1day}), yielding test MAEs of **0.295** (Q1), **0.432** (Q2), **0.414** (Q3), and **0.221** (Q4).
    *   **Model B (Operational):** Adds cold-weather flags, time-of-day indicators, and weather-by-time interactions, slightly improving test MAEs to **0.293** (Q1), **0.431** (Q2), **0.413** (Q3), and **0.220** (Q4).
    *   **Model C (Polychronic):** Adds the main effect of `pct_poc` alongside multiplicative polychronic interaction terms (lagᵢₜ⁽ᵏ⁾ × pct_pocᵢ), yielding test MAEs of **0.294** (Q1), **0.432** (Q2), **0.416** (Q3), and **0.224** (Q4).
<br><br>

***
<br>

## **Empirical Findings: Polychronic Elasticity and the Equity-Efficiency Tradeoff**
<br>

Evaluating Model C against Model B across all four seasons uncovered a critical divergence between system-wide aggregate metrics and station-level distributional fairness:
*   **Inverted Short-Term Autocorrelation:** The polychronic interaction terms are highly statistically significant (p < 0.001) and structurally consistent across all four quarters. Short-term lag interactions are negatively signed across every season: `Lag 30min x POC` is **-0.093** (Q1), **-0.076** (Q2), **-0.083** (Q3), and **-0.088** (Q4), and `Lag 1hr x POC` is **-0.062** (Q1), **-0.050** (Q2), **-0.047** (Q3), and **-0.046** (Q4). The 1-day diurnal lag interaction (`Lag 1day x POC`) is also consistently negative (**-0.041** to **-0.057**, p < 0.001), whereas the 3-hour lag interaction (`Lag 3hr x POC`) is positively signed (**+0.012** to **+0.028**).
*   **Theoretical Coherence with Critical Time Studies:** Rather than showing stronger short-term chaining, these coefficients demonstrate that what happened 30 to 60 minutes ago is a significantly weaker signal for current demand in higher-POC neighborhoods. Consistent with Mahadeo's concept of stretched and compressed racialized time and Gee et al.'s time penalty framework, mobility in minoritized neighborhoods exhibits more fluid, event-responsive rhythms shaped by structural friction and multi-tasking rather than rigid clock-boundedness. Standard models calibrated on majority-white Center City stations over-predict the stickiness of short-term demand in diverse neighborhoods.
*   **Redistribution of Predictive Accuracy:** Contrary to pre-registered Hypothesis H2, Model C does not lower system-wide aggregate MAE. Instead, station-level error decomposition reveals that Model C redistributes predictive accuracy across urban space with a consistent demographic crossover point at **30% to 40% non-white population**:
    *   **Low-POC Tracts (< 30% non-white):** Stations experience slight MAE degradation under Model C (such as high-income Center City corridors including 18th and Washington, 13th and Spruce, 4th and Bainbridge, and 24th and Race).
    *   **High-POC Tracts (> 50% non-white):** Stations in North and West Philadelphia experience substantial MAE reductions and improved forecasting accuracy.
    *   **Aggregate:** Because Indego stations are disproportionately concentrated in whiter, wealthier Center City tracts with high baseline volumes, accuracy gains in historically underserved neighborhoods are masked and offset by minor losses in the core when averaged into a single system-wide MAE.
<br><br>

***
<br>

## **Operational Governance and Methodological Limitations**
<br>

These findings demonstrate that aggregate accuracy metrics like system-wide MAE are not neutral. When bikeshare infrastructure is unevenly distributed, optimizing for aggregate MAE implicitly prioritizes prediction accuracy in affluent, majority-white districts while tolerating systematic miscalibration in transit-dependent minority communities, which can lead to poorly timed bike rebalancing (empty docks during morning surges or full docks at night).
*   **Equity-Aware Feature Engineering:** Rather than treating race as a static variable to control away (which only shifts the intercept and can encode discriminatory baseline volume assumptions), interacting demographics with temporal lags operationalizes structural friction and temporal inequality as behavioral moderators.
*   **Limitations and Future Extensions:** Because demographics are measured at the census tract level, the models are subject to ecological inference constraints and cannot separate individual rider identity from neighborhood context. In addition, trip origin counts are right-censored by physical dock capacity and real-time bike availability. Future extensions include incorporating real-time dock inventory logs, testing Zero-Inflated Negative Binomial specifications, and designing equity-weighted loss functions that explicitly penalize accuracy disparities in underserved mobility zones.