---
title: "IntimaCity: Mobile Subjective GIS and Affective AR"
code: PHL
index: 8
date: "2026-01"
role: "App Developer, Researcher"
skills: [html-css-javascript, python, machine-learning, computer-vision]
keywords: ["3D Modeling", "Affective Computing", "Android App", "App Development", "AR", "Computer Vision", "Digital Twins", "iOS App", "Mask2Former", "Panoptic Segmentation", "Qualitative Study", "Subjective Segmentation", "Unity Engine", "Ecological Momentary Assessment", "Expo", "Firebase", "GLMM", "HCI", "Hesitation Latency", "Procedural Shaders", "React Native", "Subjective GIS"]
lat: 39.953676698751416
lon: -75.19877431476016
summary: "Mobile Subjective GIS research instrument and AR platform quantifying urban intimacy through affective hesitation latency, decoupled momentary assessment, and Mask2Former semantic segmentation."
summaryVi: "IntimaCity là công cụ nghiên cứu GIS trên thiết bị di động, đồng thời là nền tảng thực tế tăng cường (AR). IntimaCity đo xem mỗi người cảm thấy gần gũi với từng nơi trong thành phố đến mức nào. Công cụ này ghi nhận thời gian người dùng ngập ngừng khi bày tỏ cảm xúc, tách riêng bước đánh giá tức thời và dùng Mask2Former để phân đoạn ảnh theo ngữ nghĩa."
wip: true
cover: "https://framerusercontent.com/images/LaD9ACeUaAqZ03dWrSAINJViPk.png"
---

Traditional urban informatics treats built environment as an objective collection of edges and nodes, neglecting how subjective experiences of safety, belonging, and precarity shift across intersecting identities. While conventional methods for mapping urban emotion rely either on expensive biometric hardware (such as EEG or skin conductance sensors) or post-hoc surveys prone to recall bias, **IntimaCity** introduces a mobile Subjective GIS (sGIS) research instrument that turns smartphone interaction behavior itself into an affective sensor. By measuring **Hesitation Latency (Hₗ)**, defined as the milliseconds elapsed between visual capture and spatial categorization, combined with user-defined **Subjective Spatial Segmentation** (`Object`, `Context`, or `Global` focus), the platform captures the divergence between what a city looks like objectively and how it feels subjectively.
<br><br>

***
<br>

## **Decoupled Input Protocol and Behavioral Sensing**
<br>

To mitigate the Hawthorne Effect and ensure physical pedestrian safety while logging in precarious environments, the mobile instrument implements a two-stage decoupled input workflow:
*   **Stage 1: Gut Reaction (Camera UI/UX):** A rapid, in-situ capture loop where the participant photographs a streetscape, selects an emotion from the **Urban 12** grid (derived from Russell's Circumplex Model of Affect to map continuous `valence_score` and `arousal_score` coordinates on [-1.0, 1.0]), toggles a binary safety anchor (`Safe` vs. `Uneasy`), and selects a spatial focus scale (`Object`, `Context`, or `Global`). An invisible hesitation timer runs locally from the camera shutter click (T₀) to the final scale selection (T₁) to record `hesitation_ms` (Hₗ) as a behavioral proxy for cognitive load and physiological arousal.
*   **Stage 2: Semantic Reflection (Gallery UI/UX):** A post-hoc reflection phase where incomplete logs are flagged with a bright orange notification badge in the user's gallery. Once in a safe or stationary setting, participants review their captures and enter qualitative descriptions (`subjective_label`) detailing the specific environmental triggers, allowing researchers to quantify the shift between immediate gut reactions and delayed semantic rationalization.
<br><br>

***
<br>

## **System Architecture and Procedural AR Shaders**
<br>

The system pairs an offline-resilient mobile client with a cloud machine learning backend and an Augmented Reality (AR) visualization engine:
*   **Mobile Client and Cloud Pipeline:** Built in **React Native (Expo)**, the client computes Hₗ locally and persists logs in `AsyncStorage` to handle low-connectivity urban corridors before syncing to **Firebase Firestore**. A **Python** cloud pipeline enriches each geolocated log by querying the **OpenWeatherMap API** for ambient temperature (`weather_temp`) and running **Mask2Former** universal image segmentation on the captured scene to extract objective pixel ratios for impervious surfaces (`ml_impervious`, buildings and roads) and vegetation density (`ml_veg_density`).
*   **Unity AR Procedural Shader Mapping:** In the visualization layer, subjective affective vectors drive a real-time parametric thermal shader overlaid onto the physical urban mesh:
    *   **Valence (`valence_score` to Gradient Shift):** Shifts the spectral palette from cool blues and purples (-1.0, gloomy) to warm reds and oranges (+1.0, energized).
    *   **Arousal (`arousal_score` to Gradient Repeat):** Modulates thermal banding frequency from broad, smooth waves (low arousal) to high-frequency noise and vibration (high arousal).
    *   **Hesitation Latency (`hesitation_ms` to Edge Range):** Maps high cognitive load (Hₗ > 3000 ms) to intense edge glitching and geometric distortion.
    *   **Safety (`safety_toggle` to Midtones):** Toggling `Uneasy` crushes midtones and shadows (-0.5), generating a darkened, high-contrast atmosphere.
    *   **Focus Scale (`focus_scale` to Alpha Mask):** Selecting `Object` constrains the thermal shader strictly to the target **Mask2Former** semantic mask, whereas `Global` applies the shader across the entire viewport.
<br><br>

***
<br>

## **Intersectional Hypotheses and Multi-Sited Study Design**
<br>

Designed as a longitudinal, within-subjects observational study (N ≈ 20) across North American cities including **Philadelphia, PA**, **Anchorage, AK**, **Toronto, ON**, and **Saguenay, QC**, IntimaCity evaluates three pre-registered hypotheses:

*   **H1 (Hyper-Vigilance and Scale):** Participants with marginalized identities or shorter residential tenure will exhibit a higher frequency of `Object`-level segmentation (scanning for specific localized threats or physical barriers), whereas participants with dominant identities will exhibit higher `Global`-level segmentation (attending to holistic ambiance).
*   **H2 (Cognitive Load Proxy):** Elevated Hesitation Latency (Hₗ) values will correlate with areas of high urban volatility (measured as spatial variance of Valence/Arousal in clustered cities like Philadelphia and temporal variance in isolated sites like Saguenay).
*   **H3 (Gut vs. Reflective Divergence):** A statistically significant divergence will emerge between immediate gut-reaction states and post-hoc semantic labels, particularly within corridors marked as `Uneasy`.

To account for repeated observations nested within participants while controlling for intersectional covariates, the analysis specifies a **Generalized Linear Mixed-Effects Model (GLMM)**:

Y_scale = β₀ + β₁(Hesitation) + β₂(Tenure) + β₃(Race) + β₄(Gender) + β₅(Disability) + β₆(Orientation) + β₇(Education) + β₈(Occupation) + β₉(Housing) + β₁₀(Transit) + (1 | ParticipantID) + ε

Future extensions of the platform will overlay contemporary affective latency surfaces and subjective segmentation maps onto historical Home Owners' Loan Corporation (HOLC) redlining polygons, testing for **emotional redlining** where historical segregation boundaries continue to shape the cognitive load and spatial comfort of marginalized residents.