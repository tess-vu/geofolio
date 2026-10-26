---
title: "Equitable Mass Appraisal: Spatial Hedonic Modeling for Property Tax Assessments"
code: PHL
index: 1
date: "2025-10"
role: "Applied Data Scientist, Researcher"
team:
  - { name: "Alex Stauffer" }
  - { name: "Joshua Rigsby" }
  - { name: "Jun Luu" }
  - { name: "Mark Deng" }
  - { name: "Ming Cao" }
client: "Philadelphia Office of Property Assessment"
skills: [r, machine-learning]
keywords: ["AVM", "Big Data", "Hedonic Price Model", "OLS", "Practical Applications", "Regression", "Urban Analytics", "10-Fold Cross-Validation", "caret", "Econometrics", "Fixed Effects", "Heteroskedasticity", "k-Nearest Neighbors", "Mass Appraisal", "Regressive Taxation", "Spatial Feature Engineering"]
links:
  - { label: "GitHub", href: "https://github.com/tess-vu/public-policy-analytics/tree/main/midterm-project" }
lat: 39.953676698751416
lon: -75.19877431476016
contourSource: philadelphia
summary: "An automated valuation model leveraging hedonic OLS regression, spatial feature engineering, and demographic data to predict residential property prices and identify assessment inequities in Philadelphia."
summaryVi: "Mô hình định giá tự động dùng hồi quy hedonic theo phương pháp bình phương tối thiểu thông thường (OLS) để dự báo giá nhà và phát hiện những điểm thiếu công bằng trong việc thẩm định giá ở Philadelphia. Mô hình sử dụng thông tin nhân khẩu học cùng các biến được xây dựng từ dữ liệu không gian."
cover: "https://framerusercontent.com/images/cvodFH9jeqzLedhm322Lo5i66Gc.png"
media:
  - { src: "https://framerusercontent.com/images/T1YqzWv9cuhFpiSEChDCNU870.png", alt: "" }
  - { src: "https://framerusercontent.com/images/U0cO5KOZBudUHo2b3o3WSTxJ16Q.png", alt: "" }
  - { src: "https://framerusercontent.com/images/cvodFH9jeqzLedhm322Lo5i66Gc.png", alt: "" }
  - { src: "https://framerusercontent.com/images/sP8KVzOGdUtFPUt59zN9pl4H1E.png", alt: "" }
  - { src: "https://framerusercontent.com/images/VtYskdnwYk12dYxfyATlS40x9ck.png", alt: "" }
  - { src: "https://framerusercontent.com/images/7LJQ20zKbsNaoiYpyw7IykIdeDo.png", alt: "" }
  - { src: "https://framerusercontent.com/images/2fingwdOVlmSQcgxBzbzT5WUBNs.png", alt: "" }
  - { src: "https://framerusercontent.com/images/ph4wtua1IElF3Nq1A0kTBMEMgM.png", alt: "" }
  - { src: "https://framerusercontent.com/images/MJneotpU3fy1pzaSXJx3idTyGI.png", alt: "" }
  - { src: "https://framerusercontent.com/images/nNCQYoqDUuYocwxa1DT4aYHzg.png", alt: "" }
  - { src: "https://framerusercontent.com/images/YsH2PnPZr62R8UnTOQJ1iF3ICY.png", alt: "" }
---

This project develops a hedonic price model to estimate the fair market value of residential properties in Philadelphia, Pennsylvania. By quantifying the intangible value of spatial proximity and socioeconomic context alongside standard structural attributes, the analysis provides a robust automated valuation model (AVM) for mass appraisal and market analysis. 
<br><br>

***
<br>

## **Data Engineering and Spatial Featurization**
<br>

The analysis merges 2023 to 2024 residential sales records from OpenDataPhilly with 2023 American Community Survey (ACS) demographics and local amenity data to yield 26,344 complete observations. The data pipeline addresses highly right-skewed distributions by applying log transformations to the sale price, square footage, distance to Center City, and distance to parks.

The `sf` package in R drives the spatial feature engineering process:
*   **Transit Proximity:** Constructed a 2,640-foot (half-mile) buffer around each property to calculate the count of intersecting SEPTA transit stops.
*   **Amenity Density:** Implemented a k-Nearest Neighbors (k = 4) algorithm to measure the average distance to convenience and food amenities extracted from OpenStreetMap.
*   **Distance Metrics:** Calculated the Euclidean distance from each property to the boundaries of the nearest park and to the Center City coordinate anchor at City Hall.
<br><br>

***
<br>

## **Hedonic Pricing Model and Validation**
<br>

The predictive workflow utilizes an Ordinary Least Squares (OLS) regression strategy built through four hierarchical iterations. The final specification incorporates structural dimensions (square footage, bathrooms, fireplaces, age polynomials), census traits (median household income, vacancy rates, single-family zoning percentages), spatial amenities, and fixed effects for both neighborhoods and fiscal quarters. Interaction terms between amenity density and downtown distance capture compounding spatial benefits.

*   **Predictive Accuracy:** Validated using 10-fold cross-validation via the `caret` package, the final model achieved an R-squared of 0.825, explaining approximately 83% of the variance in Philadelphia home prices. The model yielded a Mean Absolute Error (MAE) of 72,328 USD.
*   **Key Drivers:** Stepwise regression identified the natural log of square footage, neighborhood fixed effects, median household income, the number of bathrooms, and the number of fireplaces as the five most significant predictors of property value.
<br><br>

***
<br>

## **Diagnostics and Policy Implications**
<br>

While the median residual hovered near 2,339 USD, indicating unbiased predictions for typical homes, the Root Mean Squared Error (RMSE) reached 137,219 USD. This discrepancy highlights the model's difficulty in accurately predicting high-value luxury outliers. Residual vs. fitted diagnostic plots displayed a distinct funnel shape, confirming heteroskedasticity where prediction error variance increases as property value rises.

Mapping the spatial residuals uncovers systematic assessment disparities with direct policy implications for property taxation:
*   **Institutional Distortion:** The model severely under-predicts property values in University City, reflecting the market distortions caused by concentrated tax-exempt institutional land owned by Drexel University and the University of Pennsylvania.
*   **Regressive Taxation Risk:** The model systematically over-predicts values in historically disinvested neighborhoods such as Parkside and Wynnefield. Utilizing this unadjusted model for mass appraisal would risk regressive taxation, forcing lower-income homeowners to pay taxes based on assessed values that exceed actual market worth.