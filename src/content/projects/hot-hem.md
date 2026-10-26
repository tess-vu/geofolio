---
title: "Optimization for Suffering: The Hottest Route Available"
titleVi: "Tối Ưu Hóa Cái Khổ: Tìm Tuyến Đường Nóng Nhất"
code: HCM
index: 15
date: "2025-12"
role: "Applied AI/ML Researcher"
skills: [machine-learning, python, remote-sensing, computer-vision]
keywords: ["Computer Vision", "Dijkstra's Algorithm", "GPU", "Image Segmentation", "Mask2Former", "Parallel Programming", "XGBoost", "ALOS PALSAR-2", "ArcGIS Pro", "Environmental Justice", "Feature Ablation", "GeoAI", "GLCM Texture", "Google Street View", "Land Surface Temperature", "Landsat 8/9", "NetworkX", "OSMnx", "Pedestrian Routing", "SAR Backscatter", "SHAP", "Spatial Cross-Validation", "Urban Heat Island"]
links:
  - { label: "GitHub", href: "https://github.com/tess-vu/hot-hem" }
lat: 10.8106
lon: 106.7091
contourSource: hcmc
summary: "A GeoAI pipeline integrating computer vision and remote sensing to predict micro-scale Land Surface Temperature (LST) and identify the hottest pedestrian routes in Ho Chi Minh City, highlighting systemic infrastructural deficits."
summaryVi: "Quy trình GeoAI kết hợp thị giác máy tính với viễn thám để dự đoán nhiệt độ bề mặt đất (LST) cho từng khu vực nhỏ ở Thành phố Hồ Chí Minh. Qua việc xác định những tuyến đường đi bộ nóng nhất, nghiên cứu làm rõ những thiếu hụt mang tính hệ thống trong hạ tầng đô thị."
wip: true
cover: "https://framerusercontent.com/images/XA8VXf0l142q4Rcpbfn37RRfY7M.jpeg"
media:
  - { src: "https://framerusercontent.com/images/shT0JQeB3Wqn3ayxlVp1RdCwXrU.png", alt: "" }
  - { src: "https://framerusercontent.com/images/dKoxf8fm6M8MPfw6Bw58liM9fY.png", alt: "" }
  - { src: "https://framerusercontent.com/images/zvmEen1DllJokpJjwYX5SS0WPfo.png", alt: "" }
  - { src: "https://framerusercontent.com/images/n5cCOc1nYrdNFEsbvgUW3X5I.png", alt: "" }
  - { src: "https://framerusercontent.com/images/Dpwmiq3Os8KxFzT7OgCbgfrVD6Y.png", alt: "" }
  - { src: "https://framerusercontent.com/images/LEVqXkyL3TTY84KCPCopfiS1SM.png", alt: "" }
  - { src: "https://framerusercontent.com/images/wxNriDjitJVKaJkbwPjrdkkEDpg.png", alt: "" }
  - { src: "https://framerusercontent.com/images/N5wkFPtcXnq9ySVVDufnS4hfzU.png", alt: "" }
  - { src: "https://framerusercontent.com/images/4AdalO4c9lx5XoGIP4tMvkb5njo.png", alt: "" }
  - { src: "https://framerusercontent.com/images/YlDOhKpLBwhB90ZyA8H40dB444.png", alt: "" }
  - { src: "https://framerusercontent.com/images/EFbDWNfLC8q0oOVNDORgUeqYXpM.png", alt: "" }
---

Pedestrian heat exposure is a critical health risk in dense tropical cities, yet standard routing algorithms prioritize shade-finding, subtly transferring the burden of climate adaptation onto individuals. Hot Hẻm is a spatial data science pipeline that operationalizes pedestrian heat exposure in Hồ Chí Minh City (HCMC), Vietnam, by inverting this paradigm. It combines Google Street View (GSV) imagery, semantic image segmentation, and satellite remote sensing to predict micro-scale Land Surface Temperature (LST) across the urban pedestrian network. Applying Dijkstra's algorithm, the system actively seeks the hottest walking paths to pinpoint infrastructure failures and prioritize municipal investments in tree canopy and shaded corridors.
<br><br>

***
<br>

## **Data Engineering and Computer Vision**
<br>

The project establishes a composite framework tracking both macro-scale physical terrain and human-scale urban morphology.

*   **Satellite Remote Sensing:** Multi-temporal raster composites were generated in Esri ArcGIS Pro. Landsat 8/9 (30-meter resolution) provided thermal and vegetation indices including LST, Emissivity, and NDVI. ALOS PALSAR-2 (50-meter resolution) provided radar backscatter structural proxies through HH/HV polarization and GLCM texture metrics, while the ALOS World 3D DSM provided elevation and sky-view factor approximations.
*   **Pedestrian Network Extraction:** A pedestrian routing graph was extracted via OSMnx yielding 28,445 nodes and 74,710 edges across Districts 1, 2, and 8. Over 20,400 GSV images were sampled at 50-meter intervals along this network to provide high-density streetscape measurement.
*   **Semantic Segmentation:** Deployed Mask2Former Swin-Large, pretrained on Mapillary Vistas, to process 640x640 GSV imagery using Google Colab Pro A100 GPU acceleration. The model's 65 predicted classes were remapped into seven analytical superclasses (Vegetation, Sky, Building, Pavement/Road, Water, Vehicle/Clutter, Other) to extract pixel-level streetscape proportions for thermal prediction.
<br><br>

***
<br>

## **Spatial Machine Learning Pipeline**
<br>

Two distinct XGBoost regression models were trained to predict LST at network nodes. The Full Model utilized 18 features including the GSV superclass percentages to achieve maximum predictive power in sampled areas. The Deployment Model utilized 11 raster-only features to enable city-wide extrapolation where street imagery was unavailable.

*   **Spatial Cross-Validation:** To prevent spatial autocorrelation leakage, a leave-one-ward-out cross-validation strategy was implemented across 17 wards. To control overfitting, the Ben Thanh ward was explicitly held out as a spatially-separated early stopping set (1,835 samples). The An Phú ward was completely reserved as the final generalization holdout test set.
*   **Model Performance:** The Full Model achieved a Holdout R-squared of 0.736 and a Mean Absolute Error (MAE) of 0.574°C. The Deployment Model achieved a Holdout R-squared of 0.589 and MAE of 0.752°C.
*   **Feature Interpretability:** SHAP (SHapley Additive exPlanations) analysis identified landcover class, NDVI, and emissivity as the top predictive features across both configurations, accounting for over 55% of the predictive power in the deployment model.
<br><br>

***
<br>

## **Network Routing Optimization**
<br>

LST predictions were mapped onto the OSMnx graph nodes. Dijkstra’s algorithm calculated routes across 13 Origin-Destination (OD) pairs spanning short, medium, and long distances using tunable heat penalty and reward edge costs.

*   **Shared Model Routing:** Applying the raster-only Deployment Model uniformly across the entire study area resulted in severe mean-reversion, yielding a 0.000°C spread between the hottest and coolest paths across all OD pairs because the predicted thermal gradients were too smooth to differentiate alternatives.
*   **Hybrid Patchwork Routing:** Applying the Full Model inside GSV-sampled wards and the Deployment Model elsewhere, paired with Gaussian boundary smoothing, successfully generated distinct thermal routes. However, the coolest possible route averaged only a 0.17°C temperature reduction versus the absolute shortest path.
<br><br>

***
<br>

## **Findings and Constraints**
<br>

The routing outputs empirically demonstrate the inequity of heat exposure. Taking the coolest path in HCMC incurs a 26.5% distance penalty (adding 5.83 km to a 22 km route) for a marginal 0.43°C maximum average temperature reduction. This trade-off highlights that route-level thermal differentiation is constrained at current 30-meter remote sensing resolutions, underscoring that physical infrastructure investments are significantly more effective than individual pedestrian route adjustments.

Model performance exhibited high inter-ward variability, highlighting limitations in spatial transferability where district morphologies differ fundamentally. For example, elevation-dominated profiles in District 8 perform poorly under models trained on vegetation-dominated profiles in District 2.