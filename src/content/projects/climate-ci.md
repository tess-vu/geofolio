---
title: "Mapping the Flood Tax: FEMA Map Revisions and Racial Wealth Inequality"
code: PHL
index: 13
date: "2026-04"
role: "Econometrician, Geospatial Researcher"
skills: [python, r, remote-sensing, machine-learning]
keywords: ["ACS Data", "Causal Inference", "Climate Adaptation", "Difference-in-Differences", "Environmental Justice", "FEMA NFHL", "Hedonic Price Model", "OLS", "Regression Discontinuity", "Residential Sorting", "SAR Backscatter", "Sentinel-1", "Spatial Econometrics"]
links:
  - { label: "GitHub", href: "https://github.com/tess-vu/climate-causal-inference" }
lat: 39.9526
lon: -75.1652
contourSource: philadelphia
summary: "Causal inference research design and preliminary multi-city empirical analysis combining Spatial Regression Discontinuity, Difference-in-Differences, and Sentinel-1 SAR inundation imagery to estimate whether FEMA flood map revisions act as regressive wealth shocks."
summaryVi: "Khi FEMA điều chỉnh bản đồ nguy cơ ngập lụt, liệu những hộ có ít tài sản hơn có chịu thiệt hại nặng hơn nếu tính theo tỷ lệ tài sản bị mất? Để ước tính tác động này, nghiên cứu áp dụng thiết kế suy luận nhân quả kết hợp hồi quy gián đoạn theo không gian (Spatial RD) với phương pháp sai phân kép (DiD). Phân tích thực nghiệm sơ bộ tại nhiều thành phố còn sử dụng ảnh radar khẩu độ tổng hợp (SAR) của vệ tinh Sentinel-1 để xác định phạm vi ngập."
wip: true
cover: "https://framerusercontent.com/images/LaD9ACeUaAqZ03dWrSAINJViPk.png"
---

Climate adaptation policy increasingly relies on information disclosure, such as updated flood hazard maps and mandatory insurance requirements, under the assumption that accurate risk signals guide efficient market pricing. However, empirical studies estimate that U.S. floodplain homes are collectively overvalued by tens to hundreds of billions of dollars because flood risk is systematically under-capitalized, particularly among lower-income and minority homebuyers. When the Federal Emergency Management Agency (FEMA) revises its Flood Insurance Rate Maps (FIRMs) and reclassifies parcels into Special Flood Hazard Areas (SFHAs), triggering both a salient information shock and mandatory flood insurance purchase requirements for federally backed mortgages, who bears the resulting wealth shock?

Developed for SSPP 6080 (Climate Change and Economic Opportunity), this project establishes a causal inference framework and preliminary multi-city empirical analysis to test whether FEMA flood map revisions function as regressive wealth transfers that widen the racial wealth gap and accelerate climate-induced residential sorting.
<br><br>

***
<br>

## **Causal Identification Strategy: Spatial RD and Difference-in-Differences**
<br>

To disentangle the causal effect of regulatory flood zone designation from underlying topographic and neighborhood confounders, the study pairs a sharp **Spatial Regression Discontinuity (RD)** design with a **Difference-in-Differences (DiD)** residential sorting framework:

*   **Spatial Regression Discontinuity at the SFHA Cutoff:** Exploiting historical FEMA Letters of Map Revision (LOMRs) and FIRM updates from the National Flood Hazard Layer (NFHL) linked to parcel-level transactions (ZTRAX / CoreLogic), the running variable distᵢ is defined as the signed geodesic distance from parcel *i* to the newly designated SFHA boundary (positive inside the SFHA where Dᵢ = 1, negative outside where Dᵢ = 0):

    ln(Pᵢ) = α + τDᵢ + β₁distᵢ + β₂(Dᵢ × distᵢ) + Xᵢ'γ + δⱼ + μₜ + εᵢ

    Allowing the distance polynomial slopes (β₁ and β₁ + β₂, or higher-order polynomials f⁻(distᵢ) and f⁺(distᵢ)) to flex independently on either side of the boundary isolates the local average treatment effect τ of SFHA reclassification on transaction prices.

*   **Distributional Heterogeneity Specification:** To test whether downward price adjustments concentrate disproportionately in historically underserved communities (where home equity represents the vast majority of household net worth), the RD specification interacts treatment status with pre-revision census tract minority share and median household income:

    ln(Pᵢₜ) = α + τ₁Dᵢₜ + τ₂(Dᵢₜ × MinorityShareⱼ) + f(distᵢ) + Xᵢₜ'γ + δⱼ + μₜ + εᵢₜ

*   **Sentinel-1 SAR Remote Sensing Boundary Validation:** A core threat to any spatial RD design is that the administrative boundary might coincide with a sharp physical risk cliff. To validate that true physical flood hazard varies smoothly across the regulatory line while treatment jumps discontinuously, the design integrates 10-meter resolution **ESA Copernicus Sentinel-1 Synthetic Aperture Radar (SAR)** imagery (6-to-12-day revisit cycle, penetrating cloud cover during storm events) to map observed flood inundation extents across revised SFHA cutoffs, alongside McCrary running-variable density tests for strategic LOMA bunching and pre-revision covariate balance checks.
*   **Information Signal vs. Insurance Mandate Channels:** Because SFHA designation bundles an information shock with an insurance cost mandate, the model exploits state-level variation in real estate flood disclosure laws and county-level cumulative FEMA disaster declarations to separate updated risk beliefs from carrying-cost capitalization, supplemented by a tract-level DiD panel tracking post-revision demographic turnover.
<br><br>

***
<br>

## **Preliminary Empirical Evidence: Philadelphia vs. New Orleans**
<br>

To demonstrate why the distributional consequences of flood map revisions depend heavily on local market salience and baseline sorting, preliminary spatial and econometric analyses were conducted across two contrasting urban markets using FEMA NFHL polygons and American Community Survey (ACS) 5-year tract data:

*   **Philadelphia, PA (Low-Salience, Waterfront Amenity Regime):** Across Philadelphia County census tracts, SFHA coverage averages **3.5%** of tract area, concentrated along the Delaware and Schuylkill riverfronts. OLS regression of tract SFHA share on neighborhood racial composition reveals a statistically significant **negative gradient** (slope = -0.064, p = 0.001). Across income quintiles, mean SFHA exposure rises from **2.27%** in Q1 (lowest income, 88.8% minority share) and **1.98%** in Q2 (84.8% minority share) to **5.62%** in Q5 (highest income, 30.5% minority share). In a low-salience market where flood risk is weakly capitalized, waterfront amenity premiums (views, walkability, and park access) dominate, concentrating baseline SFHA exposure in wealthier, whiter tracts.
*   **Orleans Parish / New Orleans, LA (High-Salience, Experiential Learning Regime):** In contrast, SFHA coverage in Orleans Parish averages **24.0%** of tract area and spans all income quintiles almost uniformly: **26.4%** in Q1 (92.9% minority share), **23.5%** in Q2 (84.0% minority), **21.6%** in Q3 (70.0% minority), **24.0%** in Q4 (44.0% minority), and **23.0%** in Q5 (34.8% minority). OLS regression shows a weakly **positive racial gradient** (slope = +0.109, p = 0.082), reflecting city-wide below-sea-level topography where majority-minority neighborhoods (such as the Lower Ninth Ward and Holy Cross) bear slightly higher exposure.
*   **Testable Cross-Market Predictions:** Because catastrophic lived experience (such as Hurricane Katrina) has already updated risk beliefs in high-salience markets like New Orleans, map revisions there primarily price in incremental insurance carrying costs. Conversely, in low-salience markets like Philadelphia where flood risk remains an abstraction, SFHA reclassification acts as a sharp, novel information shock that can trigger abrupt downward price corrections for unhedged homeowners.