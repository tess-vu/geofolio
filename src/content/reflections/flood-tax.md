---
title: "Mapping the Flood Tax: FEMA Flood Map Revisions, Property Values, and Racial Wealth Inequality"
author: "Tess Vu"
started: "2026-04"
category: "Paper"
pdf: "/media/flood_tax.pdf"
cover: "/media/flood_tax_cover.png"
---

### Written for SSPP 6080: Climate Change and Economic Opportunity
<br>

## 1. Introduction and Motivation
<br>

Climate adaptation policy increasingly relies on information disclosure, that is updated flood maps, risk ratings, and insurance mandates for example, to guide household decision-making. In essence, if homebuyers access accurate flood hazard information, prices *should* adjust to reflect risk and discourage development in dangerous areas. This reasoning is supported by decades of federal investment in the National Flood Insurance Program (NFIP) and FEMA’s flood mapping enterprise.
<br><br>

However, growing evidence suggests this model carries poorly understood distributional consequences. Hino and Burke (2021) find that U.S. floodplain homes are collectively overvalued by roughly $32.6–$55.6 billion, with an average flood zone discount of approximately 2.1%, which is far below the actuarially efficient discount of 4.7% to 10.6%. The degree of capitalization varies systematically as commercial buyers and purchasers in strict-disclosure states show substantially larger price responses, while less-informed and lower-income buyers absorb disproportionate residual risk. Bakkensen and Barrage (2017) demonstrate that belief heterogeneity about flood risk drives residential sorting, and Bakkensen and Ma (2020) provide direct evidence that lower-income and minority households are more likely to sort into high-risk flood zones.
<br><br>

According to these patterns and concerning climate adaptation policy, when FEMA revises its flood maps—reclassifying parcels from outside to inside Special Flood Hazard Areas (SFHAs) and subsequently triggering mandatory insurance purchase requirements—who bears the resulting wealth shock? If the pre-revision equilibrium was characterized by systematically incomplete capitalization of flood risk, particularly among lower-income and minority homeowners, then a map revision that suddenly makes risk salient could function as a regressive wealth transfer. Meaning property values decline, and those least positioned and tooled to absorb the loss, so households for whom home equity constitutes the majority of net worth, experience the sharpest impacts.
<br><br>

This concern connects to the course’s treatment of climate change as a distributional challenge. Park (2024) argues in *Slow Burn* that well-intentioned climate adaptation policies can carry unintended consequences when they interact with underlying market forces. For example, place-based resilience investments may accelerate gentrification, displacing the communities they were designed to protect. Flood map revisions operate in reverse, where downward price adjustments concentrate losses among homeowners least positioned to absorb them, potentially widening the racial wealth gap.
<br><br>

This study proposes to estimate the causal effect of FEMA flood map revisions on property values and residential sorting patterns, with explicit attention to heterogeneous impacts across neighborhoods of varying income and racial composition. The core identification strategy is a spatial regression discontinuity (RD) design exploiting the sharp boundary between designated SFHAs and adjacent non-SFHA parcels, directly paralleling the logic of Ebenstein et al. (2017), where the Huai River boundary generates exogenous variation in pollution policy treatment.
<br><br>

***

## 2. Literature Review
<br>

### 2.1 Flood Risk Capitalization in Housing Markets
<br>

The hedonic pricing literature has long studied whether environmental risks are reflected in property values. In the flood risk context, evidence increasingly points toward systematic under-capitalization. Hino and Burke (2021) conduct a comprehensive nationwide analysis by using two decades of transaction data and quasi-experimental variation from flood map updates to find an average flood zone discount of roughly 2%, which is far below efficient-market benchmarks. Gourevitch et al. (2023) estimate that U.S. residential properties exposed to flood risk are overvalued by $121–$237 billion.
<br><br>

Bakkensen and Barrage (2017) provide a theoretical framework for these patterns where their dynamic housing market model demonstrates that heterogeneous flood risk beliefs can reconcile the mixed empirical evidence. That is, optimistic buyers bid up prices in flood zones while pessimistic buyers sort away. They estimate that coastal property prices exceed fundamentals by approximately 13% with a 6% sensitivity scenario. A sudden information correction such as a flood map revision may trigger abrupt rather than smooth price adjustments.
<br><br>

### 2.2 Information Shocks and Distributional Consequences
<br>

Park (2024) articulates the general problem that climate adaptation policies can produce regressive outcomes when they interact with pre-existing inequalities. Flood map revisions may operate analogously to gentrification-inducing resilience investments, but in reverse with downward price adjustments that concentrate losses among the least mobile and least capitalized homeowners.
<br><br>

The racial wealth gap literature takes the stakes even further. To elaborate, home equity constitutes a far larger share of total net worth for Black and Hispanic households than for white households, with the median Black household holding roughly $24,100 in net worth compared to $188,200 for white households as of 2019 (Bhutta et al., 2020). The environmental justice literature further documents that lower-income and minority households disproportionately reside in environmentally disadvantaged areas (Currie, 2011), and Bakkensen and Ma (2020) confirm this pattern for flood risk specifically. This pre-existing sorting means flood map revisions are not distributionally neutral and that they are more likely to affect neighborhoods with higher concentrations of minority and lower-income residents.
<br><br>

### 2.3 Regression Discontinuity as a Causal Identification Strategy
<br>

In the original RD design a known rule assigns treatment based on whether a continuous running variable exceeds a threshold. Cattaneo and Titiunik (2022) discuss that the design’s credibility rests on the assumption that all unobserved determinants of the outcome vary smoothly across the threshold, such that any discontinuous change in outcomes at the cutoff can be attributed to the treatment.
<br><br>

More precisely, Ebenstein et al. (2017) use a two-stage least squares (2SLS) method in which the Huai River boundary instruments for PM₁₀ exposure. Their first stage and reduced-form equations share the structure:
<br><br>

where  is an indicator for being north of the Huai River,  is degrees of latitude (the running variable), and the interaction term  allows the slope of the latitude polynomial to differ on each side of the boundary, which is an important feature of valid RD estimation. The identification assumption is that unobserved determinants change smoothly at the boundary. The FEMA flood zone boundary provides an analogous spatial discontinuity, as detailed in the next section.
<br><br>

***

## 3. Research Objectives and Questions
<br>

The proposed study addresses three primary research questions:
<br><br>

Question 1: Do FEMA flood map revisions cause discontinuous changes in property values at the newly designated SFHA boundary? Specifically, what is the causal effect of being reclassified into a Special Flood Hazard Area on transaction prices, relative to comparable parcels just outside the new boundary?
<br><br>

Question 2: Are these property value impacts heterogeneous by neighborhood income level and racial composition? Do map revisions produce larger or smaller price discontinuities in majority-minority neighborhoods or lower-income census tracts?
<br><br>

Question 3: Do flood map revisions alter residential sorting patterns, and if so, are the resulting demographic changes consistent with climate-induced displacement of vulnerable populations? Do lower-income and minority homeowners differentially exit newly designated flood zones?
<br><br>

***

## 4. Research Design and Empirical Strategy
<br>

### 4.1 Identification Strategy with Spatial Regression Discontinuity
<br>

The core identification strategy uses the sharp spatial discontinuity created by FEMA flood zone boundary revisions, so when FEMA updates its Flood Insurance Rate Maps (FIRMs), parcels that were previously classified outside the SFHA may be reclassified into it, or vice versa. Parcels newly designated as SFHA become subject to mandatory flood insurance purchase requirements for federally backed mortgages, which constitutes both an information shock as the parcel is now officially recognized as flood-prone and a regulatory treatment where insurance mandates increase carrying costs.
<br><br>

The running variable in this design is the geodesic distance from each property to the nearest FEMA SFHA boundary, signed positive for parcels inside the SFHA and negative for parcels outside (Figure 3). The treatment indicator  equals 1 for parcels inside the newly designated SFHA boundary. The equation is:
<br><br>

where  is the slope of the distance polynomial outside the SFHA boundary and  is the slope inside, allowing the control function to flex separately on each side of the cutoff. This specification generalizes to higher-order polynomials by replacing the linear distance terms with , where  and  are estimated independently on each side. Permitting different slopes is standard practice in RD estimation (Lee and Lemieux, 2010; Cattaneo and Titiunik, 2022) and mirrors the  interaction in Ebenstein et al. (2017).
<br><br>

The parameter τ captures the causal effect of SFHA designation on property values under the identifying assumption that all unobserved determinants of housing prices vary smoothly across the SFHA boundary. This is the direct spatial analog of the assumption in Ebenstein et al. (2017) where unobserved determinants of the outcome change smoothly as they cross the boundary.
<br><br>

### 4.2 Heterogeneity Analysis
<br>

To address the distributional question (Question 2), the baseline specification is augmented with interaction terms:
<br><br>

ln(Pᵢ) = α + τ₁Dᵢ + τ₂(Dᵢ × MinorityShareⱼ) + f(distᵢ) + Xᵢγ + δⱼ + μₜ + εᵢ
<br><br>

where MinorityShareⱼ is the pre-revision share of non-white residents in census tract j. The coefficient τ₂ tests whether the property value impact of SFHA designation differs across neighborhoods of varying racial composition. An analogous specification replaces MinorityShare with tract-level median household income. A negative τ₂ on the income interaction would indicate that SFHA designation causes larger price declines in lower-income neighborhoods, consistent with the regressive wealth shock hypothesis.
<br><br>

### 4.3 Residential Sorting Analysis
<br>

To address Question 3, the study proposes a difference-in-differences framework comparing demographic composition changes in tracts that experienced boundary revisions (treatment) to tracts with stable boundaries (control), before and after the map update. Outcomes include changes in tract-level racial composition, homeownership rates, and income distributions from the American Community Survey. This supplementary analysis does not possess the same sharp identification as the RD component, but provides suggestive evidence about the medium-run sorting consequences of flood map revisions.
<br><br>

***

## 5. Data Sources and Construction
<br>

Table 1: Summarizes the primary data sources, their spatial resolution, and their role in the research design.
<br><br>

| Data Source                            | Provider          | Unit of Observation                 | Temporal Coverage          | Role in Study                              |
|----------------------------------------|-------------------|-------------------------------------|----------------------------|--------------------------------------------|
| National Flood Hazard Layer            | FEMA              | Parcel / Polygon                    | Ongoing (Historical LOMRs) | Treatment Assignment (SFHA Designation)    |
| ZTRAX / CoreLogic                      | ICPSR / CoreLogic | Property Transaction                | 1996 – 2020+               | Outcome Variable (Transaction Prices)      |
| Sentinel-1 SAR Imagery                 | ESA Copernicus    | 10-meter pixel (6 – 12-day revisit) | 2014 – Present             | RD Validation (Inundation Mapping)         |
| American Community Survey (ACS) 5-Year | Census Bureau     | Census Tract                        | 2009 – 2023                | Heterogeneity Dimensions, Sorting Outcomes |

### 5.1 FEMA National Flood Hazard Layer (NFHL)
<br>

The primary treatment data comes from FEMA’s National Flood Hazard Layer, a geospatial dataset of digitized Flood Insurance Rate Maps. As a critical note, FEMA periodically revises these maps through Letters of Map Revision (LOMRs) and comprehensive map updates, reclassifying parcels between SFHA and non-SFHA designations. The study will use the timing and spatial extent of these revisions to its advantage as the source of quasi-experimental variation. FEMA maintains historical records of boundary changes, providing an opportunity for construction of a panel tracking each parcel’s flood zone designation over time. Because SFHA boundaries typically bisect developed residential areas, parcels near revised boundaries tend to have regular transaction activity. Pooling across the dozens of counties that experience FIRM revisions in any given year, the effective RD sample is anticipated to be in the tens of thousands.
<br><br>

### 5.2 Property Transaction Data
<br>

Geocoded property transaction records will be drawn from county assessor and deed records, following the approach of Hino and Burke (2021). The ideal dataset would include transaction prices, dates, property characteristics (square footage, bedrooms, lot size, year built), and precise geographic coordinates permitting linkage to FEMA boundary shapefiles. Vendor datasets such as ZTRAX (Zillow Transaction and Assessment Database) or CoreLogic provide national coverage at the parcel level. The former alone contains over 400 million public records across approximately 2,750 U.S. counties, with characteristics and coordinates for roughly 150 million parcels (Knight-Ingram, 2026).
<br><br>

### 5.3 Satellite-Derived Flood Exposure Validation
<br>

A distinctive methodological contribution of this proposal is the integration of satellite remote sensing to validate that the SFHA boundary corresponds to genuine discontinuities in regulatory treatment rather than physical inundation risk. Sentinel-1 Synthetic Aperture Radar (SAR) imagery, which penetrates cloud cover and is available at approximately 10-meter resolution on a 6–12 day revisit cycle, can be used to map actual flood extent during storm events. By comparing Sentinel-1-derived inundation maps to FEMA SFHA boundaries, the study can test the critical assumption that the regulatory boundary is not simply tracking a physical risk gradient. If actual inundation patterns are smooth across the SFHA boundary while regulatory treatment is discontinuous, the RD design’s identifying assumption is strengthened. Sentinel-1's global coverage and revisit cycle make it likely that multiple flood events per year coincide spatially with revised SFHA boundaries, providing sufficient observations to assess whether inundation gradients are continuous across the regulatory cutoff.
<br><br>

### 5.4 Demographic and Neighborhood Data
<br>

Census tract-level demographic data from the American Community Survey (ACS) 5-year estimates will provide pre-revision measures of racial composition, median household income, homeownership rates, and housing tenure. These variables serve as both heterogeneity dimensions and as outcomes in the sorting analysis, and because Bakkensen and Ma (2020) document systematic sorting of lower-income and minority households into flood-prone areas, these subgroups constitute a substantial share of the boundary population. If continuous interaction terms are imprecisely estimated, stratifying the sample into three categories of tract-level minority share or median income is a potential alternative.
<br><br>

***

## 6. Threats to Identification and Robustness
<br>

### 6.1 Running Variable Manipulation
<br>

The foremost threat to any RD design is the possibility that units can strategically manipulate their score to obtain preferred treatment assignment. In this context, there are two forms of potential manipulation. First, individual property owners could lobby FEMA to adjust boundary placement. While FEMA does accept Letters of Map Amendment (LOMAs) from individual property owners who provide elevation certificates demonstrating their parcel is above the Base Flood Elevation, these amendments are parcel-specific and create the kind of individual-level variation that strengthens rather than threatens the design.
<br><br>

Second, municipalities or developers could lobby for systematic boundary adjustments that correlate with neighborhood characteristics, which is a more serious concern. A McCrary (2007) density test on the distribution of properties at various distances from the boundary will be conducted to check for bunching, paralleling the validation approach in Asher and Novosad (2020).
<br><br>

### 6.2 Covariate Smoothness at the Boundary
<br>

The validity of the RD requires that observable and unobservable determinants of property values change smoothly at the SFHA boundary. Standard falsification tests include plotting pre-revision property characteristics (lot size, square footage, year built, pre-period sale prices) as functions of distance from the boundary and testing for discontinuities. If the boundary genuinely creates a sharp regulatory treatment without tracking a physical discontinuity (such as a riverbank or elevation cliff), these covariates should be balanced across the threshold. The satellite-derived inundation analysis described in Section 5.3 provides an additional, novel validation layer.
<br><br>

### 6.3 Bundled Treatments
<br>

A conceptual challenge is that SFHA designation bundles at least two treatments simultaneously with an information signal (this parcel is officially flood-prone) and a regulatory mandate (mortgage holders must purchase flood insurance). Disentangling the information channel from the cost channel is not straightforward with a single RD design. States with varying disclosure laws provide one source of heterogeneity that may help separate these channels, following Hino and Burke’s (2021) finding that the flood zone discount is larger in strict-disclosure states. The study will estimate separate RD effects for high- and low-disclosure-law states to probe this mechanism.
<br><br>

### 6.4 External Validity
<br>

As emphasized in the treatment of RD designs, the main drawback of the approach is potentially low external validity because causal identification is highly local. The estimated treatment effect τ applies specifically to properties near the SFHA boundary, not to all properties in flood-prone areas, meaning properties deep inside or far outside the floodplain may face different price dynamics. This limitation is inherent to the RD framework but does not undermine the policy relevance of the estimates as the boundary population is precisely the population most directly affected by map revisions.
<br><br>

***

## 7. Findings, Policy, and Preliminary Research
<br>

### 7.1 Expected Findings and Policy Relevance
<br>

Based on the existing literature, the study anticipates a statistically significant property value discount for parcels reclassified into SFHAs, consistent with Hino and Burke’s (2021) approximately 2% average discount. The central hypothesis is that this discount is heterogeneous where it is larger in majority-minority neighborhoods and lower-income tracts, where pre-revision flood risk capitalization was likely weakest.
<br><br>

If confirmed this finding would demonstrate that information disclosure policies that are often framed as efficient market corrections to incomplete information (Goulder and Parry, 2008) can inadvertently function as regressive wealth shocks. The magnitude of this regressivity depends on the pre-existing degree of risk under-capitalization, the concentration of minority homeownership in affected areas, and the availability of compensating policy mechanisms.
<br><br>

The policy implication is not to withhold risk information as that would be both paternalistic and inefficient, but rather to pair disclosure with targeted assistance, such as phased insurance premium subsidies for low-income homeowners, enhanced risk communication before map updates take effect, or homeowner assistance funds financed by the efficiency gains from improved risk pricing. As Park (2024) writes, effective adaptation policy requires diagnosing the underlying drivers of inequality in climate damages rather than assuming that efficiency-enhancing interventions are distributionally neutral.
<br><br>

The sorting analysis may further reveal whether flood map revisions accelerate residential displacement. If lower-income and minority households disproportionately exit newly designated flood zones, in effect replaced by wealthier and more risk-aware buyers purchasing at a discount, then map revisions could function as a mechanism of climate-driven demographic change, connecting to the residential sorting dynamics addressed in the course’s environmental justice discussions.
<br><br>

### 7.2 Preliminary Descriptive Evidence
<br>

Preliminary analysis of two contrasting markets, Philadelphia and Orleans Parish, illustrates why the distributional consequences of SFHA designation cannot be inferred from cross-sectional exposure patterns in any single city. In Philadelphia, SFHA coverage averages roughly 3.5% of tract area and is concentrated in higher-income neighborhoods along the Schuylkill and Delaware riverfronts (Figures 1 & 2, left panels). The negative correlation between minority share and SFHA coverage (slope = −0.064, p = 0.001; Figure 4, left panel) reflects the well-documented waterfront amenity premium, where luxury housing development gravitates toward locations that bundle desirable amenities, so views, recreational access, or walkability, with underlying flood exposure (Bin et al., 2008). The positive amenity component can dominate when flood risk is weakly capitalized, producing the counterintuitive pattern of wealthier, less diverse neighborhoods bearing greater SFHA exposure.
<br><br>

Orleans Parish presents a very different profile as SFHA coverage averages approximately 24% of tract area and is distributed nearly uniformly across income quintiles, ranging from 21.6% to 26.4% (Figure 5, right panel). The weakly positive racial gradient (slope = 0.109, p = 0.082; Figure 4, right panel) suggests modestly higher exposure in majority-minority tracts, but the dominant feature is universality where flood risk in New Orleans is a city-wide condition shaped by below-sea-level topography rather than a localized waterfront phenomenon. This near-universal exposure exists in a market where catastrophic lived experience, most notably Hurricane Katrina, has already partially updated risk beliefs through experiential learning (Gallagher, 2014). Gourevitch et al. (2023) find that overvalued flood-zone properties are concentrated in counties with lower climate concern and weaker disclosure regimes, consistent with the expectation that markets lacking recent disaster experience will exhibit weaker pre-revision risk capitalization.
<br><br>

These contrasting profiles produce a testable prediction. In low-salience markets like Philadelphia, where flood risk is an abstraction rather than a lived reality, SFHA reclassification should function as a genuinely novel information shock, producing larger property value adjustments. In high-salience markets like New Orleans, where experiential learning has already partially capitalized flood risk, the marginal information content of a map revision is smaller, and the treatment effect may primarily reflect increased insurance carrying costs rather than updated risk beliefs. The proposed national RD design can test this directly by interacting the treatment effect with county-level measures of prior disaster exposure, such as cumulative FEMA disaster declarations or historical flood insurance take-up rates. This interaction provides a clean empirical test of whether the information channel or the insurance mandate channel dominates the price response to SFHA reclassification—this is a distinction with direct implications for how disclosure policies should be paired with complementary interventions.
<br><br>

***

## 8. Conclusion
<br>

This proposal outlines a study applying the regression discontinuity framework to a policy-relevant question at the intersection of climate adaptation, housing markets, and racial wealth inequality. By taking advantage of the sharp spatial discontinuity created by FEMA flood zone boundary revisions, the study would produce credible causal estimates of how climate risk disclosure policies affect property values and whether those effects are distributed regressively.
<br><br>

The integration of Sentinel-1 SAR imagery to validate the regulatory boundary represents a methodological innovation bridging geospatial analytics with causal inference. As climate change intensifies flood hazards and FEMA accelerates map modernization, understanding who pays the flood tax when risk information arrives, and designing complementary policies to mitigate regressive outcomes, sits squarely at the intersection of climate change and economic opportunity that this course has gone over.
<br><br>

***

## Figures
<br>

![Figure 1](/media/figures/fig1_sfha_map_comparison.png)
*Figure 1: Illustrates the SFHA boundary in two contrasting study markets.*
<br><br>

![Figure 2](/media/figures/fig2_sfha_zoomed_comparison.png)
*Figure 2: Zoomed insets showing how the regulatory cutoff bisects residential neighborhoods.*
<br><br>

![Figure 3](/media/figures/fig3_causal_pathway.png)
*Figure 3: Summarizes the causal pathway from SFHA reclassification to distributional outcomes.*
<br><br>

![Figure 4](/media/figures/fig4_scatter_comparison.png)
*Figure 4: Preliminary descriptive evidence on the distribution of SFHA exposure across neighborhood demographics in two contrasting markets.*
<br><br>

![Figure 5](/media/figures/fig5_income_comparison.png)
*Figure 5: Preliminary descriptive evidence on the distribution of SFHA exposure across neighborhood demographics in two contrasting markets.*
<br><br>

***

## References
<br>

Asher, S., & Novosad, P. (2020). Rural roads and local economic development. American Economic Review, 110(3), 797–823. https://doi.org/10.1257/aer.20180268
<br><br>

Bakkensen, L. A., & Ma, L. (2020). Sorting over flood risk and implications for policy reform. Journal of Environmental Economics and Management, 104, 102362. https://doi.org/10.1016/j.jeem.2020.102362
<br><br>

Bakkensen, L., & Barrage, L. (2017). Flood risk belief heterogeneity and coastal home price dynamics: going under water? National Bureau of Economic Research. https://doi.org/10.3386/w23854
<br><br>

Bhutta, N., Chang, A. C., Dettling, L. J., & Hewitt, J. W. H. W. a. F. J. (2020, September 28). Disparities in wealth by race and ethnicity in the 2019 Survey of Consumer Finances. https://www.federalreserve.gov/econres/notes/feds-notes/disparities-in-wealth-by-race-and-ethnicity-in-the-2019-survey-of-consumer-finances-20200928.html
<br><br>

Bin, O., Crawford, T. W., Kruse, J. B., & Landry, C. E. (2008). Viewscapes and flood hazard: Coastal Housing Market Response to amenities and risk. Land Economics, 84(3), 434–448. https://doi.org/10.3368/le.84.3.434
<br><br>

Burke, M., & Emerick, K. (2016). Adaptation to Climate Change: Evidence from US Agriculture. American Economic Journal Economic Policy, 8(3), 106–140. https://doi.org/10.1257/pol.20130025
<br><br>

Cattaneo, M. D., & Titiunik, R. (2022). Regression discontinuity designs. Annual Review of Economics, 14(1), 821–851. https://doi.org/10.1146/annurev-economics-051520-021409
<br><br>

Currie, J. (2011). Inequality at birth: Some causes and consequences. National Bureau of Economic Research. https://doi.org/10.3386/w16798
<br><br>

Ebenstein, A., Fan, M., Greenstone, M., He, G., & Zhou, M. (2017). New evidence on the impact of sustained exposure to air pollution on life expectancy from China’s Huai River Policy. Proceedings of the National Academy of Sciences, 114(39), 10384–10389. https://doi.org/10.1073/pnas.1616784114
<br><br>

Gallagher, J. (2014). Learning about an Infrequent Event: Evidence from Flood Insurance Take-Up in the United States. American Economic Journal Applied Economics, 6(3), 206–233. https://doi.org/10.1257/app.6.3.206
<br><br>

Goulder, L. H., & Parry, I. W. H. (2008). Instrument choice in environmental policy. SSRN Electronic Journal. https://doi.org/10.2139/ssrn.1117566
<br><br>

Gourevitch, J. D., Kousky, C., Liao, Y., Nolte, C., Pollack, A. B., Porter, J. R., & Weill, J. A. (2023). Unpriced climate risk and the potential consequences of overvaluation in US housing markets. Nature Climate Change, 13(3), 250–257. https://doi.org/10.1038/s41558-023-01594-8
<br><br>

Hino, M., & Burke, M. (2021). The effect of information about climate risk on property values. Proceedings of the National Academy of Sciences, 118(17). https://doi.org/10.1073/pnas.2003374118
<br><br>

Knight-Ingram, D. (2026, April 10). 7 things to know about the ZTRAX Database at ICPSR. ICPSR. https://www.icpsr.umich.edu/sites/icpsr/news/7-things-to-know-about-the-ztrax-database-at-icpsr
<br><br>

Lee, D. S., & Lemieux, T. (2010). Regression Discontinuity Designs in Economics. Journal of Economic Literature, 48(2), 281–355. https://doi.org/10.1257/jel.48.2.281
<br><br>

Matlack, J., & Vigdor, J. (2006). Do rising tides lift all prices? income inequality and housing affordability. In National Bureau of Economic Research. https://doi.org/10.3386/w12331
<br><br>

McCrary, J. (2007). Manipulation of the running variable in the regression discontinuity design: A density test. Journal of Econometrics, 142(2), 698–714. https://doi.org/10.1016/j.jeconom.2007.05.005
<br><br>

Park, R. J. (2024). Slow burn. In Princeton University Press eBooks. https://doi.org/10.1515/9780691221045
<br><br>

Park, R. J., Goodman, J., Hurwitz, M., & Smith, J. (2020). Heat and learning. American Economic Journal Economic Policy, 12(2), 306–339. https://doi.org/10.1257/pol.20180612