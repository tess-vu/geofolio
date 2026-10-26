---
title: "Hot City, Heated Calls: Explainable ML for Urban Heat and 311 Demand"
code: NYC
index: 4
date: "2025-12"
role: "Researcher"
team:
  - { name: "Mark Deng", role: "Researcher" }
skills: [python, remote-sensing, html-css-javascript, machine-learning]
keywords: ["EDA", "Explanatory Modeling", "OLS", "Random Forest", "SHAP", "Web Development", "311 Data", "BallTree kNN", "Explainable AI (XAI)", "GridSearchCV", "Landsat NDVI", "NLCD", "OSMnx", "Socrata API", "Urban Heat Island", "Urban Morphology"]
links:
  - { label: "GitHub", href: "https://github.com/tess-vu/hot-city-heated-calls" }
lat: 40.7128
lon: -74.006
contourSource: nyc
summary: "Analyzing how environmental, socioeconomic, and urban morphology factors influence 311 quality of life complaints under extreme heat versus normal heat conditions using Random Forest and SHAP."
summaryVi: "Nghiên cứu dùng Random Forest và SHAP để phân tích những phản ánh về chất lượng cuộc sống mà người dân gửi qua hệ thống 311. Khi trời nóng gay gắt, ảnh hưởng của các yếu tố môi trường, kinh tế, xã hội và hình thái đô thị đến những phản ánh này thay đổi ra sao so với những ngày nóng bình thường?"
cover: "https://framerusercontent.com/images/42si9Vut7gKi42XYP2xqh2so.png"
media:
  - { src: "https://framerusercontent.com/images/SG0Kj4rhUdKQ5VKfIYxd3Bl6oQc.png", alt: "" }
  - { src: "https://framerusercontent.com/images/3x9VD5BGH3jo40ZCMoePE0s0l50.png", alt: "" }
  - { src: "https://framerusercontent.com/images/7j72klrNuGQ73cZtobIpRteiE.png", alt: "" }
  - { src: "https://framerusercontent.com/images/or1uXbeVtQ7x60ChjUUPoLHT1pg.png", alt: "" }
  - { src: "https://framerusercontent.com/images/tASbsWvmSC2w4iCwXVyz3NDzNI.png", alt: "" }
  - { src: "https://framerusercontent.com/images/RNAHeFmEKsfbfE5u7CDlsp3Wks.png", alt: "" }
  - { src: "https://framerusercontent.com/images/wOXzp5sCOQ7fi9WJwUNtmLzPZ8.png", alt: "" }
  - { src: "https://framerusercontent.com/images/sbIG8j7xZRKzHq9qiFFQSazuHKY.png", alt: "" }
  - { src: "https://framerusercontent.com/images/5AeC7Z0oYySge1Qcf73CGUAyaaQ.png", alt: "" }
  - { src: "https://framerusercontent.com/images/AUrv9YzEkoUXbIniqdDFzvcRPiY.png", alt: "" }
  - { src: "https://framerusercontent.com/images/7TCcp36SGnU1KCCA9c4zDfT8oc.png", alt: "" }
---

Extreme heat is one of the deadliest environmental hazards in the United States, significantly impacting urban public health and sustainable development. In dense metropolitan cities like New York City, extreme heat interacts with the built environment, local infrastructure, and the socioeconomic climate to shape where service disruptions and complaints occur, degrading the overall quality of life for residents. This project investigates how environmental, socioeconomic, and urban morphology factors influence New York City 311 service requests during extreme heat weeks versus normal heat weeks. The analysis establishes an Ordinary Least Squares (OLS) regression baseline before utilizing Random Forest machine learning models and SHapley Additive exPlanations (SHAP) to interpret the complex, non-linear drivers of urban complaints.
<br><br>

***
<br>

## **Data Engineering and Feature Aggregation**
<br>

The study area encompasses New York City at the census tract spatial resolution during the summer of 2025 (June 1 through August 23). Weekly quality of life (QoL) complaint rates per capita were calculated and partitioned into two thermal regimes: extreme heat weeks (at least two days reaching 93 degrees Fahrenheit at the JFK weather station) and normal heat weeks.

- **311 Complaint Processing:** Over 700,000 raw 311 calls from summer 2025 were queried via the Socrata API, spatially joined to 2020 census tracts, and filtered into heat-sensitive QoL categories: Noise and Social Activity, Outdoor/Public Space, Sanitation, Water Infrastructure, and Infrastructure Heat Stress.
- **Socioeconomic Indicators:** Processed 2022 5-year American Community Survey (ACS) data via the `cenpy` module to extract tract-level demographics: median household income, poverty rate, percent renters, percent limited English proficiency, percent with a bachelor's degree or higher, and percent non-white.
- **Environmental Metrics:** Computed zonal statistics across tracts for percent tree canopy and percent impervious surface using 2023/2024 NLCD rasters. Landsat imagery provided the Normalized Difference Vegetation Index (NDVI), and NYC Open Data provided the Water Cover Ratio (WCR).
- **Urban Morphology and Spatial Access:** Calculated Building Density (BD) and weighted Average Height (AH) from NYC building footprint shapefiles. Processed OpenStreetMap data via `osmnx` to generate a 500-meter Point of Interest (POI) density metric and utilized `scikit-learn` BallTree structures to calculate the k-Nearest Neighbor (kNN) mean distance to subway stations.
<br><br>

***
<br>

## **Exploratory Data Analysis and OLS Baseline**
<br>

Visual and statistical explorations revealed distinct clustering in how NYC residents report QoL issues.

- **Call Volume Paradox:** Histograms revealed a leftward shift in heat week call distributions relative to normal weeks, showing a slight overall call reduction during extreme heat periods. This conflicts with the initial hypothesis but suggests behavioral shifts where individuals insulate themselves indoors with air conditioning, reducing their exposure to outdoor noise or sanitation issues. However, 38.3% of tracts (852 tracts) still experienced higher call volumes during extreme heat weeks, indicating that heat amplifies complaints differently depending on local vulnerability.
- **Multicollinearity:** Variance Inflation Factor (VIF) analysis indicated that socioeconomic and environmental inequality are tightly bundled. Variables like percent renters, building density, and percent impervious surface are highly correlated, reinforcing the need for machine learning models that remain robust against multicollinearity.
- **OLS Regression Shortfalls:** Separate cross-sectional OLS models for normal and extreme heat weeks yielded low explanatory power, with R-squared values of 0.084 and 0.088 respectively. While certain features like impervious surface, NDVI, poverty rate, percent non-white, building density, and average height showed statistically significant linear associations, the low R-squared values confirm that linear models fail to capture the complex human-environment interactions driving 311 reporting.
<br><br>

***
<br>

## **Random Forest Modeling and SHAP Interpretability**
<br>

To capture non-linear behavioral dynamics, Random Forest regressors were optimized using 3-fold Grid Search cross-validation. The machine learning models substantially outperformed the OLS baselines, achieving a test R-squared of **0.2738** for normal heat weeks and **0.2458** for extreme heat weeks. 

SHAP values were extracted to decompose the predictions into additive contributions for each predictor, revealing critical urban observations:
- **Top Structural Drivers:** Average building height (AH), percent non-white, and NDVI emerged as the strongest predictive contributors across both thermal regimes.
- **Non-Linearity:** SHAP scatter plots demonstrated that non-linear relationships are standard.
  - **U-Shaped Height Effects:** Average building height exhibits a distinct U-shaped relationship. Neighborhoods with very low or very high average building heights generate elevated complaint densities, whereas mid-rise environments generate the fewest complaints, likely balancing shade provision with adequate airflow.
  - **Inverted-U Demographics:** Percent non-white and percent renters show an inverted-U pattern. Tracts with very low or very high values report lower 311 densities, while mixed or intermediate levels are associated with higher reporting.
  - **Linear Greenery:** NDVI uniquely maintains a relatively consistent linear negative relationship, confirming that higher levels of vegetation consistently correlate with fewer QoL complaints.
- **Thermal Regime Shifts:** Proximity to water (WCR) increases in predictive importance during extreme heat weeks, highlighting the heightened value of cooling amenities. Conversely, building density transitions from an inverted-U shape under normal conditions to a roughly monotonic negative relationship during extreme heat, suggesting that dense environments trigger stronger indoor retreat behaviors when temperatures cross critical thresholds.
<br><br>

***
<br>

## **Conclusions and Limitations**
<br>

The integration of Random Forest and SHAP proves that the relationships between urban form, social composition, the environment, and quality of life are highly non-linear and context dependent. While the models effectively isolated the shifting importance of water proximity and green space during heat waves, the Random Forest models explain approximately 25% of the total variance. This indicates that 311 service-request behavior is shaped by informal social dynamics, reporting biases, and localized infrastructural shocks that require even broader datasets to fully decode.