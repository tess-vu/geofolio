---
title: "Deep Learning for Earth Observation: Wildfire Damage and Multispectral Vision"
code: PHL
index: 11
date: "2026-01"
role: "AI/ML Engineer"
team:
  - { name: "Luciano Lu" }
  - { name: "Ming Cao" }
skills: [python, machine-learning, remote-sensing, computer-vision]
keywords: ["CNN", "Computer Vision", "MobileNetV2", "Multispectral", "Raster Data", "Random Forest", "Semantic Segmentation", "Sentinel-2", "STAC API", "Transfer Learning", "U-Net", "3DEP DEM", "Cloud-Native Geospatial", "Dask", "Dice Focal Loss", "dNBR", "Earth Observation", "EuroSAT", "Google Earth Engine", "Keras", "Spatial Cross-Validation", "TensorFlow", "Wildfire Damage", "xarray"]
links:
  - { label: "Project site", href: "https://tess-vu.github.io/vision-EO" }
  - { label: "GitHub", href: "https://github.com/tess-vu/vision-EO" }
lat: 34.10640979073965
lon: -118.34932524681612
contourSource: la
contourCrop: { zoom: 2 }
summary: "Cloud-native machine learning and deep learning workflows for multispectral land-cover classification and post-wildfire structural damage segmentation."
summaryVi: "Dự án xây dựng các quy trình học máy và học sâu dành riêng cho nền tảng đám mây. Một quy trình dùng ảnh đa phổ để phân loại lớp phủ mặt đất. Quy trình còn lại dùng kỹ thuật phân đoạn ảnh để khoanh vùng những phần công trình bị hư hại sau cháy rừng."
wip: false
cover: "https://framerusercontent.com/images/LaD9ACeUaAqZ03dWrSAINJViPk.png"
---

This repository and portfolio encompass applied machine learning and computer vision workflows for Earth observation, developed using a modern, cloud-native geospatial stack (`pystac-client`, `odc-stac`, `rioxarray`, `xarray`, and `TensorFlow`/`Keras`). Moving from classical pixel-based algorithms to deep convolutional architectures, these projects examine how spatial locality, spectral depth, and topographic context drive predictive performance on satellite imagery.
<br><br>

***
<br>

## **2025 LA Wildfires: Structural Damage Prediction**
<br>

The January 2025 Los Angeles wildfires burned through steep chaparral canyons directly into high-density residential areas of the Wildland-Urban Interface (WUI). Civic agencies typically wait weeks for labor-intensive field inspections before allocating rebuilding resources, estimating insurance liabilities, or deploying soil stabilization teams. This project frames post-fire structural damage assessment as a semantic segmentation task in predicting destroyed structures at the pixel level from satellite imagery and topographic data before field inspections are complete.
<br><br>

### **Data Engineering and Feature Architecture**
<br>

The workflow processes two major January 2025 events, which are the Palisades Fire (coastal Santa Monica Mountains) and the Eaton Fire (inland San Gabriel foothills), with STAC APIs at a 20m resolution across 385,371 combined Area of Interest (AOI) pixels. To prevent target leakage, spectral indices are used strictly as inputs, while ground truth labels are derived exclusively from independent CAL FIRE Damage Inspection (DINS) field records (buffered by 15m to account for GPS drift).

Each pixel is represented by a 7-channel feature tensor:
* **Spectral Change and Context:** Pre-fire and post-fire Sentinel-2 L2A bands (NIR, SWIR) alongside the delta Normalized Burn Ratio (dNBR). Retaining raw bands alongside dNBR preserves absolute reflectance context across varying land covers.
* **Topographic Shadow Mitigation:** In January, low solar angles in steep north-facing canyons cast deep shadows that mimic severe burn signatures. USGS 3DEP 10m DEM aspect is explicitly fed into the tensor so the model can disentangle solar illumination artifacts from true fire damage.
* **Structural Presence:** Rasterized Microsoft US Building Footprints allow the model to distinguish high-dNBR building pixels from surrounding burned chaparral.
<br><br>

### **Validation and Modeling Strategy**
<br>

Because fire damage clusters spatially, a random pixel split would leak spatial context and inflate metrics. The study area is partitioned into 351 globally unique 64x64 pixel blocks assigned with 5-fold Stratified Spatial K-Fold Cross-Validation. To combat severe class imbalance (damaged structures represent only 5.81% of AOI pixels, ~16:1 ratio), positive-damage training patches are oversampled 2x and a pixel-wise Random Forest baseline (`class_weight="balanced"`) is benchmarked against a 3-level Topographically-Aware U-Net. The U-Net incorporates `SpatialDropout2D` to drop entire feature maps rather than individual correlated pixels to prevent overfitting and is optimized with a custom combined loss function pairing Dice Loss (patch-level shape overlap) with Binary Focal Loss (α = 0.80, γ = 3.0 for pixel-level hard-negative mining).
<br><br>

### **Results and Diagnostics**
<br>

The Topographically-Aware U-Net achieved a cross-validated F1 score of 0.6532 ± 0.0469 and an IoU of 0.4868 ± 0.0520, outperforming the Random Forest baseline (F1: 0.4101 ± 0.0810, IoU: 0.2611 ± 0.0629) by +0.2431 F1 and +0.2257 IoU with substantially lower variance across folds. Random Forest feature importance revealed that raw Post-Fire SWIR (0.2609) ranked higher than dNBR (0.2089), confirming that unnormalized SWIR reflectance captures ash and charred material dynamics lost during ratio compression. While Sentinel-2's 20m resolution limits individual structure delineation compared to sub-meter commercial imagery, the pipeline confirms a strong, generalizable predictive signal for rapid post-disaster triage.
<br><br>

***
<br>

## **EuroSAT: Multispectral Land Cover Classification**
<br>

Using the EuroSAT Sentinel-2 benchmark (27,000 patches across 10 land-use/land-cover classes, expanded to 81,000 images with deterministic flip and rotation augmentation prior to a 60/40 stratified split), this project conducts a progressive ablation study across four model families to isolate the exact drivers of satellite image classification performance.

* **Classical Machine Learning (Grayscale, 3-Class Subset):** Evaluated on flattened 64x64 grayscale vectors (n x 4096) across Forest, Residential, and Industrial classes. While pairwise linear SVMs separated Forest from Industrial easily (0.9973 accuracy, 1.0000 AUC), Residential vs. Industrial failed (0.6783 accuracy) due to overlapping spatial density and texture in grayscale. Combining the SVMs with majority voting with soft-score tie-breaking yielded 0.7690 accuracy, whereas a non-linear Random Forest (300 trees) reached 0.9245 accuracy.
* **Fully Connected Networks (Grayscale, 10 Classes):** Scaling up to all 10 classes using dense networks (1-layer, 2-layer, and 4-layer with Dropout) resulted in near-random performance (0.1786, 0.1741, and 0.1594 test accuracy, respectively; 0.2103 when ensembled with probability averaging). Adding over 2.2 million parameters failed to improve accuracy because flattening destroys 2D spatial locality (edges, road geometry, field boundaries) and grayscale conversion strips discriminative spectral hue.
* **Convolutional Neural Networks and RGB Transfer Learning (10 Classes):** Preserving 2D spatial structure and RGB channels with a custom CNN immediately jumped test accuracy by over 64 percentage points to 0.8263. Replacing the custom architecture with a pretrained MobileNetV2 backbone pushed accuracy to 0.8793, proving that ImageNet visual priors transfer effectively to nadir aerial imagery, though fine-grained confusion persisted between linear features (River vs. Highway) and phenologically similar vegetation classes.
* **Multispectral Transfer Learning (RGB + NIR, 10 Classes):** To leverage Sentinel-2's spectral depth without discarding pretrained ImageNet weights, the pipeline ingests 4-channel multispectral data (RGB + Near-Infrared Band 8) and introduces a learnable 1 x 1 convolutional projection layer (`Conv2D` + `BatchNormalization`) that maps the 4-band input into a 3-channel space prior to the MobileNetV2 backbone. Trained with a two-stage optimization schedule—freezing the backbone in Stage 1 (lr = 10⁻³) to adapt the projection head, then unfreezing the top 30 layers in Stage 2 (lr = 10⁻⁴) with `EarlyStopping` and `ReduceLROnPlateau`. The multispectral model achieved a test accuracy of **0.9622**, an +8.29 percentage point gain over the best RGB model.
<br><br>

***
<br>

## **Cloud-Native Workflows**
<br>

Additional work and technical explorations include:
* **Cloud-Native Data Ingestion:** Querying and lazy-loading multi-temporal Landsat and Sentinel-2 archives with STAC APIs, `Dask`, and `odc-stac`.
* **Spectral Indices and Change Detection:** Non-ML environmental monitoring, including wildfire burn severity mapping in Sardinia using the European Open Platform for Earth Observation (EoPF).
* **Unsupervised and Supervised Pipelines:** Spectral clustering (`scikit-learn`), spatial cross-validation, hyperparameter tuning, and scalable land-cover classification workflows in Google Earth Engine (`geemap`).