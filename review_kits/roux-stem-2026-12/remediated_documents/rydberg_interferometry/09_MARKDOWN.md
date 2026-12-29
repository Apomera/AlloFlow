## Abstract

We present a Rydberg-atom interferometry-based technique for voltage measurement between electrodes embedded in an atomic vapor cell, enabling the detection of weak voltages (<0.1V< 0.1\,\mathrm{V}) and unambiguous discrimination between positive and negative polarities. This makes up for the shortcomings of measurements based on the Stark effect, which suffer from quadratic field dependence (limiting sensitivity in weak-field regimes) and incapable of distinguishing the electric field direction. Furthermore, this method extends naturally to power-frequency (PF) electric field measurements by exploiting the quasi-static approximation – valid given the PF field’s characteristic timescale (∼10−2s\sim 10^{-2}\,\mathrm{s}) vastly exceeds the interferometric measurement duration (∼10−6s\sim 10^{-6}\,\mathrm{s}). Crucially, our protocol provides instantaneous PF field reconstruction, providing comprehensive information including amplitude, frequency and phase. These advancements have direct implications for traceable voltage measurements and non-invasive characterization of PF fields near high-voltage infrastructure.

## Introduction

Rydberg atoms are highly sensitive to external electric fields due to their large polarizability, making them an excellent platform for electric field measurements1–4. The basic principle of electric field measurements relies on the Stark effect, where the energy levels of Rydberg states shift or split in the presence of an electric field. This shift can be precisely measured using techniques like electromagnetically induced transparency (EIT) spectroscopy5–8. Rydberg atoms offer significant advantages for electric field measurements, including exceptional sensitivity, a broad frequency response spanning from (direct current) DC to THz, and the unique capability of self-calibration, making them a powerful tool for precision metrology in diverse electromagnetic environments9–13.

The DC electric field strength εdc=V/d\varepsilon_{dc} = V/d between two parallel plates (separation d) in an atomic vapor cell is determined by measuring the DC Stark shifts in Rydberg spectra, which subsequently allows calibration of the induced voltage14–19. However, due to the quadratic dependence of the Stark shift on electric field strength, these methods inherently cannot determine the DC field direction and exhibit diminished sensitivity in weak field regimes. The DC field direction affects device performance and measurement accuracy in high-precision applications, such as influencing thermal effects in crystal materials20 and the trajectories and energy distribution of electrons in plasma physics21. Additionally, weak DC fields require characterizations and they are measured indirectly by fitting the Rydberg spectra16,18, which inherently rely on model-dependent assumptions. Consequently, there is a pressing need for another direct scheme capable of measuring weak DC fields and distinguishing the direction of the DC fields.

In this work, we investigate the use of Rydberg-atom interferometry to detect weak DC fields (voltages) and distinguish the directions of the DC fields (positive and negative polarities). The interference effect caused by Floquet EIT in radio-frequency (RF) dressed Rydberg atoms is the core mechanism of this scheme22. By scanning the RF phase, the sideband of the Rydberg spectra exhibits a bimodal structure, and the peak separation of the bimodal structure is monotonically decreasing as the voltage increases from −0.1V/cm-0.1\,\mathrm{V/cm} to 0.1V/cm0.1\,\mathrm{V/cm}. It is noteworthy that the peak separation varies linearly with the voltage near zero strength, which will greatly improve the measurement ability of the voltage. Given the ability to distinguish the DC field direction, we can reasonably discretize the slowly varying power-frequency (PF) field into a large number of quasi-DC fields. This method allows us to characterize the dynamics of the PF field and extract its frequency, amplitude, and phase.

## Experimental Setup and Theoretical Model

Schematic of the vapor cell setup with the probe and control beams counter-propagating through the vapor cell, and the control beam passes through an electro-optic modulator (EOM) modulated by an arbitrary waveform generator (AWG), as shown in Fig. 1(a). Inside the cell are two stainless-steel parallel electrodes with separation d. The to-be-measured voltage is applied to the two electrode plates. A MHz RF field is applied using a horn antennas fed by a RF generator. The transmission of the probe beam through the cell is monitored by the detector.

The energy-level scheme is a three-level system with ground state |1⟩|1\rangle, excited state |2⟩|2\rangle and Rydberg state |3⟩|3\rangle, as shown in Fig. 1(b). A weak probe field couples transition |1⟩↔|2⟩|1\rangle \leftrightarrow |2\rangle with coupling strength Ωp\Omega_p, and a strong control field couples transition |2⟩↔|3⟩|2\rangle \leftrightarrow |3\rangle with periodically modulated coupling strength g(t)Ωcg(t)\Omega_c. g(t) is generated by AWG and it is a periodic function with frequency ωg\omega_g and initial phase Φg\Phi_g.

The Rydberg state is highly sensitive to electric fields. Its energy is shifted by both the DC field (applied by the voltage between electrodes) and the RF field, whose frequency (in the tens of MHz range) is far from neighboring Rydberg transitions. Then the energy of the Rydberg state is ω3(t)=ω3−αε2(t)/(2ℏ)\omega_3(t) = \omega_3 - \alpha\varepsilon^2(t)/(2\hbar) with α the dipole polarizability of the Rydberg state and ε(t)=εdc+εrfcos⁡(ωst+Φ)\varepsilon(t) = \varepsilon_{dc} + \varepsilon_{rf}\cos(\omega_s t + \Phi) with DC intensity εdc\varepsilon_{dc}, RF amplitude εrf\varepsilon_{rf}, phase Φ and frequency ωs\omega_s.

The Hamiltonian of the system can be expressed as (ℏ=1\hbar = 1 in this work)

where ωp\omega_p and ωc\omega_c are the frequencies of the probe and control fields, respectively. In this scheme, either the RF field or the periodically modulated control field can split the Rydberg state into a series of sidebands. When both cases are present, there is generally no longer a stable sideband, which makes the situation complicated. However, if there is an integer multiple relationship between the frequencies of the RF field and the periodic function g(t), there will be a series of stable sidebands. Here we consider the situation that: ωs=Lωg\omega_s = L\omega_g with integer L.

We transform the system into the interaction picture and consider the conditions which makes the sidebands resolvable16,23, as shown in Fig. 1(b). When the control field dutuning is close to one of the sidebands, we can neglect the other non-resonant terms and make the rotating wave approximation (RWA)24. Then the Hamiltonian just for the n-th band (marked by |n⟩|n\rangle) can be simplified to (see supplementary material)

where

with Am=∑k=−∞+∞Jk(αεrf28ωs)Jm−2k(αεdcεrfωs)A_m = \sum_{k=-\infty}^{+\infty} J_k\left(\frac{\alpha\varepsilon_{rf}^2}{8\omega_s}\right) J_{m-2k}\left(\frac{\alpha\varepsilon_{dc}\varepsilon_{rf}}{\omega_s}\right), Δp=ωp−ω21\Delta_p = \omega_p - \omega_{21}, Δn=Δc+ωα+nωg\Delta_n = \Delta_c + \omega_\alpha + n\omega_g and Δc=ωc−ω32\Delta_c = \omega_c - \omega_{32}. Jk(.)J_k(.) is the first kind Bessel function. ωα=αεdc2/2+αεrf2/4\omega_\alpha = \alpha\varepsilon_{dc}^2/2 + \alpha\varepsilon_{rf}^2/4 is the Stark shift due to the DC and RF fields. gng_n is the Fourier coefficient of the periodic function g(t). In this work, square-wave modulation is considered and the Fourier coefficients of it are shown in supplementary material. From Eq. (3), we see that Ωn\Omega_n is the sum of a series of terms with different phases. The transmission of the probe field is proportional to |Ωn|2|\Omega_n|^2, where the cross terms represent the interference among multi-paths with different phases. We refer to this measurement scheme, which utilizes interference effects in the Rydberg atom system, as Rydberg-atom interferometry.

To study the transmission of the probe filed, we investigate the susceptibility χ, the imaginary part of which indicates the absorption characteristic of the medium. Considering atomic thermal motion, the Doppler effect shifts the probe field frequency to ωp(1+v/c)\omega_p(1 + v/c) and the control field frequency to ωc(1−v/c)\omega_c(1 - v/c) for atoms moving at velocity v, where c is the speed of light. Then the Doppler averaged susceptibility for the probe field25,26

where u=2kbT0/mu = \sqrt{2 k_b T_0 / m} is the most probable velocity with atom mass m. kbk_b is the Boltzmann constant. T0T_0 is medium temperature. d12d_{12} is the dipole matrix element corresponding to the transition |1⟩→|2⟩|1\rangle \to |2\rangle. N0N_0 and ε0\varepsilon_0 are the atom number density and the vacuum permittivity, respectively. Then we can obtain the n-th band transmission TnT_n of the probe laser as it passes through the medium

where l represents the distance the probe field travels through the medium, and λp\lambda_p is the wavelength of the probe field. Finally, we can get the whole Rydberg spectra by summing the contributions from all the sidebands TTot=∑nTnT^{\mathrm{Tot}} = \sum_n T_n. From Eqs. (4)-(5), we see that the transmission of the probe field is determined by |Ωn|2|\Omega_n|^2, which is a function of εdc\varepsilon_{dc} and RF phase Φ. Due to the precise phase modulation capability of the RF field13,27,28, we can investigate the relationships between the Rydberg spectra and the DC fields by scanning the RF field phase. This approach enables us to propose a DC field measurement scheme fundamentally distinct from the Stark effect.

## DC Voltage Measurement and Sensitivity Analysis

We present a specific example for the measurement of voltage induced by two parallel electrodes with separation d based on the Rydberg-atom interferometry. According to Ref.15, we set d = 2 mm in this work. Considering a 133Cs^{133}\mathrm{Cs} three-level system: 6S1/2−6P3/2−53S1/26S_{1/2} - 6P_{3/2} - 53S_{1/2} in a vapor cell at a controlled temperature of 300K. The polarizability of the Rydberg state 53S1/253S_{1/2} is α=71.1ℏMHz/(V/cm)2\alpha = 71.1\hbar\,\mathrm{MHz/(V/cm)}^229. The decay parameters of the system are Γ1/(2π)=2.65MHz\Gamma_1/(2\pi) = 2.65\,\mathrm{MHz} and Γ2/(2π)=0.015MHz\Gamma_2/(2\pi) = 0.015\,\mathrm{MHz}. The wavelengths of probe and control laser are chosen at λp=852nm\lambda_p = 852\,\mathrm{nm} and λc=510nm\lambda_c = 510\,\mathrm{nm} to induce the corresponding transitions, respectively. In this work, the RF field as a reference field with frequency ωs/(2π)=30MHz\omega_s/(2\pi) = 30\,\mathrm{MHz} and amplitude εrf=4V/cm\varepsilon_{rf} = 4\,\mathrm{V/cm}, Ωp/(2π)=0.1MHz\Omega_p/(2\pi) = 0.1\,\mathrm{MHz}, Ωc/(2π)=5MHz\Omega_c/(2\pi) = 5\,\mathrm{MHz}, and we set the square-wave frequency to the half that of the RF field, i.e., L = 2.

AI-estimated from rendered plot pixels — verify numerical values against source data

- Panel (a): X-axis Δc/(2π) in MHz (linear, −110 to 20); Y-axis Probe transmission in arbitrary units (linear, 0.30 to 0.46). Two series: Φ = 0 (red solid) and Φ = π/2 (blue dash-dotted) at V = 0.02 V. Main peak (n = 0) sits near −45 MHz; adjacent Floquet sidebands are spaced by ωg/(2π) = 15 MHz.
- Panel (b): X-axis RF phase Φ in rad (linear, 0 to 2π); Y-axis T1 in arbitrary units (linear, 0.33 to 0.41). Two bimodal series: V = +0.06 V (red solid; printed plot legend displays “V= 0.06V/cm”) and V = −0.06 V (blue dash-dotted; printed plot legend displays “V= -0.06V/cm”). Peak separation δΦ is smaller for positive polarity (~0.82π rad) than negative polarity (~1.24π rad).
- Panel (c) (Dual Y-Axis): X-axis voltage V in V (linear, −0.10 to 0.10). Left Y-axis: peak separation δΦ in rad (linear, ticks at π/2, π, 3π/2). Right Y-axis: DC Stark shift in MHz (linear, −10 to 0). Error bars: explicitly stated by authors as standard deviations of δΦ (and corresponding Stark shift) across 10,000 Monte Carlo repetitions with 100 kHz fluctuations of ωp and ωc.
- Panel (d): X-axis voltage V in V (linear, −0.10 to 0.10); Y-axis voltage measurement accuracy δV in V (linear, 0 to 0.004). Stark-effect uncertainty diverges above 0.004 V near V = 0, while interferometric curves remain bounded near ~0.0009–0.0012 V.

Human-review note (original figure typography): In FIG. 2(b), the printed plot legend labels the red and blue curves as V= 0.06V/cm and V= -0.06V/cm, while the figure caption and body text state V = ±0.06 V. Verify unit labeling if reproducing this figure.

**FIG. 2(c) Left Y-Axis: Interferometric Peak Separation δΦ (rad) vs. Voltage (AI-estimated from rendered plot pixels)**

| Voltage V (V) | Square wave tr=tf=0 (δΦ, rad) | Square wave tr=tf=8%τ (δΦ, rad) | Cosine modulation (δΦ, rad) |
| --- | --- | --- | --- |
| Est. δΦ | ± SD (10k trials) | Est. δΦ | ± SD (10k trials) | Est. δΦ | ± SD (10k trials) |
| −0.10 | ~1.30π (~4.08) | ±~0.02 | ~1.58π (~4.96) | ±~0.04 | ~1.40π (~4.40) | ±~0.03 |
| −0.05 | ~1.15π (~3.61) | ±~0.01 | ~1.28π (~4.02) | ±~0.02 | ~1.15π (~3.61) | ±~0.02 |
| 0.00 | ~1.00π (~3.14) | ±~0.01 | ~1.00π (~3.14) | ±~0.02 | ~1.00π (~3.14) | ±~0.02 |
| +0.05 | ~0.85π (~2.67) | ±~0.01 | ~0.73π (~2.29) | ±~0.02 | ~0.85π (~2.67) | ±~0.02 |
| +0.10 | ~0.70π (~2.20) | ±~0.02 | ~0.43π (~1.35) | ±~0.04 | ~0.60π (~1.88) | ±~0.03 |

**FIG. 2(c) Right Y-Axis (Stark Shift, MHz) & FIG. 2(d) Voltage Accuracy δV (V) vs. Voltage (AI-estimated from rendered plot pixels)**

| Voltage V (V) | Panel (c) Right Y: Stark Shift (MHz) | Panel (d) Voltage Accuracy δV (V, linear) |
| --- | --- | --- |
| Est. Shift | ± SD (10k trials) | Sq. 0% | Sq. 8%τ | Cosine | Stark effect |
| −0.10 | ~−8.9 | ±~0.15 | ~0.0010 | ~0.0017 | ~0.0008 | ~0.0005 |
| −0.05 | ~−2.2 | ±~0.10 | ~0.0009 | ~0.0012 | ~0.0009 | ~0.0009 |
| 0.00 | ~0.0 | ±~0.10 | ~0.0009 | ~0.0012 | ~0.0010 | >0.004 (diverges) |
| +0.05 | ~−2.2 | ±~0.10 | ~0.0009 | ~0.0012 | ~0.0009 | ~0.0009 |
| +0.10 | ~−8.9 | ±~0.15 | ~0.0010 | ~0.0017 | ~0.0008 | ~0.0005 |

In Fig. 2(a), we show the transmission of the probe field varies with the control field detuning under different RF phase. We see that the interval between the adjacent bands is ωg/(2π)=15MHz\omega_g/(2\pi) = 15\,\mathrm{MHz}, and the main peak is shifted by the Stark shift ωα/(2π)≈−45MHz\omega_\alpha/(2\pi) \approx -45\,\mathrm{MHz}. The maximum transmissions of the first-order bands (marked by Tn=±1max⁡T_{n=\pm 1}^{\max}, T±1T_{\pm 1} for short) varies dramatically with the RF phase. By fixing the control field detuning at the peak of the n = 1 band and scanning the RF phase, the variation of T1 with RF phase is obtained, as shown in Fig. 2(b). For V = ±0.06V, both curves show bimodal structure, but the peak separations (marked by δΦ\delta\Phi) are different. This indicates that the positive and negative polarity can be distinguished. Note that the peak separations δΦ are the same for different voltage under the square-wave modulation with L = 1 (more details see supplementary material).

To further verify the above results and discuss the systematic effects, we consider the fluctuations of ωp and ωc. Here we ignore the fluctuation of the coupling strength of the probe and control fields, i.e., Ωp and Ωc, because δΦ is independent of Ωp and Ωc (see supplementary material). In Fig. 2(c) we show the peak separations δΦ changing with voltage under different periodic functions. The results are calculated by repeating the process to obtain δΦ 10,000 times while taking into account 100KHz fluctuations of ωp and ωc, and the error bars in Fig. 2(c) are the standard deviations of δΦ. The black solid line and the green dotted line represent the square-wave modulation with tr=tf=0t_r = t_f = 0 and tr=tf=8%τt_r = t_f = 8\%\tau, respectively, and ωg/(2π) = 15 MHz.

The red dashed line is a commonly used cosine modulation in experiments, with optimal modulation frequency ωg/(2π)=30MHz\omega_g/(2\pi) = 30\,\mathrm{MHz}. These curves demonstrate that δΦ monotonically decreases as the voltage increases from −0.1V to 0.1V, confirming the ability to distinguish between positive and negative polarities using interference-based measurements. Notably, the peak separation δΦ varies linearly with the voltage near zero strength. In contrast, measurements relying on the Stark effect cannot achieve this distinction and fail near weak voltages close to 0, as illustrated by the blue dash-dotted line in Fig. 2(c). For the Stark shift, the control field is not modulated and the RF field is useless.

Thus the results for the Stark shift are calculated by replacing Ωn and Δn in Eq. (4) with Ωc and Δc′=ωc−ω32+αεdc2/2\Delta_c' = \omega_c - \omega_{32} + \alpha\varepsilon_{dc}^2/2. We further demonstrate the accuracy of the voltage measurement in Fig. 2(d). Here the accuracy defined as δV=δ(δΦ)/[∂(δΦ)/∂V]\delta V = \delta(\delta\Phi)/[\partial(\delta\Phi)/\partial V] with standard deviation δ(δΦ)\delta(\delta\Phi). The standard deviations δ(δΦ) are the same as the error bars in Fig. 2(c). It is revealed that the minimum resolvable voltage near zero using the Rydberg-atom interferometry scheme is significantly lower than that achievable with the Stark-shift-based scheme.

These findings highlight the superior sensitivity of Rydberg-atom interferometry for precision voltage measurements, particularly in the vicinity of zero voltage.

## Power-Frequency Electric Field Measurement

Power-frequency electric fields are fundamental to the operation of electrical power systems worldwide. Accurate measurement of the PF field is crucial for various applications, including ensuring the reliability of power transmission, assessing electromagnetic interference, evaluating the impact of electric fields on biological systems and monitoring the running states of high-voltage power equipment30–32. Due to the sufficiently slow variation of the PF field, the DC field measurement scheme proposed in this work can be directly extended to measure PF fields.

A PF field is modeled as εpf(t)=ε0cos⁡(ω0t+Φpf)\varepsilon_{pf}(t) = \varepsilon_0 \cos(\omega_0 t + \Phi_{pf}) with ϵ0, ω0 (50Hz or 60Hz) and Φpf being the amplitude, frequency and initial phase of it, respectively. The PF field period (10−2s10^{-2}\,\mathrm{s}) significantly exceeds the Rydberg spectrum acquisition time (10−6s10^{-6}\,\mathrm{s}), allowing the PF field to be treated as quasi-static during spectral measurements. In Fig. 3(a), we show the Rydberg spectra of n = 1 bands at different times. It is shown that the n = 1 bands indeed change dramatically with the instantaneous value of the PF field. While previous analyses assumed fixed control field detuning at the peak of the n = 1 band, which is time-dependent, i.e., Δc2=−αεrf2/4−α[εpf(t)]2/2−ωg\Delta_{c2} = -\alpha\varepsilon_{rf}^2/4 - \alpha[\varepsilon_{pf}(t)]^2/2 - \omega_g.

Here we discuss a more general situation without peak locking by fixing the control field detuning at ϵpf(t)-independent point, i.e., Δc1=−αεrf2/4−ωg\Delta_{c1} = -\alpha\varepsilon_{rf}^2/4 - \omega_g, as shown in Fig. 3(b). In Fig. 3(c), we compares the transmissions of the probe field as functions of the RF phase Φ for both detuning situations (Δc = Δc1 and Δc = Δc2). Notably, the peak separations δΦ remain identical between the two situations. In Fig. 3(d), we further demonstrate that the control field detuning (Δc = Δc1 or Δc = Δc2) does not affect the corresponding relationship between δΦ and ϵdc for the square-wave modulation with tr = tf = 0 and tr = tf = 8%τ.

AI-estimated from rendered plot pixels — verify numerical values against source data

- Panels (a) & (b): X-axis Δc/(2π) in MHz (linear, −65 to −57); Y-axis Probe transmission in arbitrary units (linear, 0.30 to 0.38+). Panel (a) shows three curves (no error bars): blue solid peaks near ~0.381 at ~−61.2 MHz; red dotted peaks near ~0.357 at ~−60.3 MHz; black dash-dotted peaks near ~0.326 at ~−61.2 MHz. Panel (b) marks Δc2 (~−61.2 MHz, peak center) and Δc1 (~−60.2 MHz, ϵpf-independent).
- Panel (c): X-axis RF phase Φ in rad (linear, 0 to 2π); Y-axis Probe transmission in arbitrary units (linear, 0.33 to 0.41). Two bimodal series (no error bars): Δc = Δc1 (black solid, peaks ~0.371) and Δc = Δc2 (red dashed, peaks ~0.402), sharing identical peak phase separation δΦ (~0.76π rad).
- Panel (d): X-axis DC field ϵdc in V/cm (linear, −0.5 to 0.5); Y-axis peak separation δΦ in rad (linear, ticks π/2, π, 3π/2). Four plotted curves (two detunings × two rise/fall times, no error bars): Δc = Δc1 (black solid) and Δc = Δc2 (red dashed) overlap identically for both tr = tf = 0 and tr = tf = 8%τ.

Human-review note (original figure legend vs. caption): In FIG. 3(a), the rendered plot legend maps the red dotted line to t = π/ω0 and the black dash-dotted line to t = 4π/(5ω0), whereas the printed caption swaps those two line-style descriptions. Preserved verbatim from source; verify with the authors if publishing.

**FIG. 3(d) Peak Separation δΦ vs. DC Electric Field ϵdc Under Fixed Detunings Δc1 and Δc2 (AI-estimated from rendered plot pixels; no error bars plotted)**

| DC Field ϵdc (V/cm) | Square wave tr=tf=0 (δΦ, rad) | Square wave tr=tf=8%τ (δΦ, rad) |
| --- | --- | --- |
| Δc = Δc1 (solid) | Δc = Δc2 (dashed) | Δc = Δc1 (solid) | Δc = Δc2 (dashed) |
| −0.5 | ~1.30π (~4.08) | ~1.30π (~4.08) | ~1.58π (~4.96) | ~1.58π (~4.96) |
| −0.25 | ~1.15π (~3.61) | ~1.15π (~3.61) | ~1.28π (~4.02) | ~1.28π (~4.02) |
| 0.0 | ~1.00π (~3.14) | ~1.00π (~3.14) | ~1.00π (~3.14) | ~1.00π (~3.14) |
| +0.25 | ~0.85π (~2.67) | ~0.85π (~2.67) | ~0.73π (~2.29) | ~0.73π (~2.29) |
| +0.5 | ~0.70π (~2.20) | ~0.70π (~2.20) | ~0.43π (~1.35) | ~0.43π (~1.35) |

Under suboptimal experimental conditions, we assume that obtaining the curve T1 as a function of RF phase Φ as shown in Fig. 3(c) (to obtain δΦ) requires a measurement time of 10−3s10^{-3}\,\mathrm{s}. Within this time-frame, the PF field is treated as a quasi-DC field, and its value can be obtained by referring to the known correspondence chart between δΦ and ϵdc as shown in Fig. 3(d). Repeated measurements over the 10−2s10^{-2}\,\mathrm{s} timescale enable full reconstruction of the PF field dynamics, as shown in Fig. 4.

The error bar of the PF field dynamics originate from the measurement errors of the instantaneous values of the PF field, which primarily stem from two aspects: discretizing the slowly varying PF field into a quasi-DC field and the measurement error of the DC field. The error bars are |εpf(t)|t=t2−εpf(t)|t=t1|+δεdc|\varepsilon_{pf}(t)|_{t=t_2} - \varepsilon_{pf}(t)|_{t=t_1}| + \delta\varepsilon_{dc} with t2−t1=0.001t_2 - t_1 = 0.001 and δεdc=δV/d\delta\varepsilon_{dc} = \delta V/d, where δV is the accuracy for the square-wave modulation with tr = tf = 8%τ in Fig. 2(d) and d = 2mm.

Reasonably, the smaller the time interval t2 − t1, the smaller the measurement error of PF field.

AI-estimated from rendered plot pixels — conceptual schematic; verify numerical values against source data

- Top-left panel: Continuous cosine waveform ϵpf(t) vs. time t (linear conceptual axes, unlabeled numerical ticks) with a highlighted short acquisition window δt = [t1, t2].
- Bottom-left inset: Bimodal probe transmission (arb. units, linear) vs. RF phase Φ (0 to 2π rad, linear) extracting peak separation δΦ.
- Bottom-right inset: Calibration curve δΦ (rad, linear, ticks π/2, π, 3π/2) vs. ϵdc (V/cm, linear, −0.5 to 0.5) for square-wave modulation tr = tf = 8%τ (printed as “8%T” in inset) with vertical error bars (same SD δ(δΦ) as FIG. 2(c)).
- Top-right panel: Reconstructed PF cosine waveform ϵpf(t) vs. t across one period showing 20 discrete sampled points with blue vertical error bars and shaded uncertainty envelope. Error bar definition (explicitly stated in text): |ϵpf(t2) − ϵpf(t1)| + δϵdc with t2 − t1 = 0.001 s, δϵdc = δV/d, and d = 2 mm; error bars are smallest near cosine extrema (where |dϵpf/dt| ≈ 0) and widest near zero-crossings (where |dϵpf/dt| is maximum).

**FIG. 4 Bottom-Right Inset Calibration Curve & Top-Right Qualitative Error Behavior (AI-estimated from rendered plot pixels)**

| Inset ϵdc (V/cm) | Inset Calibration (tr=tf=8%τ) | Reconstructed PF Waveform Regime |
| --- | --- | --- |
| Est. δΦ (rad) | ± SD Error Bar (rad) | Waveform Position | Relative Error Bar Width |
| −0.5 | ~1.58π (~4.96) | ±~0.04 | Negative trough (ω0t = π) | Smallest (near-zero slope; dominated by δϵdc) |
| 0.0 | ~1.00π (~3.14) | ±~0.02 | Zero crossings (ω0t = π/2, 3π/2) | Largest (steepest PF slope; discretization term peaks) |
| +0.5 | ~0.43π (~1.35) | ±~0.04 | Positive crests (ω0t = 0, 2π) | Smallest (near-zero slope; dominated by δϵdc) |

## Summary

In summary, we propose a voltage measurement scheme based on the Rydberg-atom interferometry, which overcomes the drawbacks of previous measurements based on the Stark effect. Our scheme enables the measurement of weak voltages and can distinguish between positive and negative electrodes. These results can be extended to the measurement of PF field. Our method enables full reconstruction of the PF field dynamics, thereby extracting complete information of it, including frequency, amplitude, and phase. These findings provide alternative techniques for voltage and PF electric field measurements.

See the supplementary material for the detailed derivation of the effective Hamiltonian, the Fourier coefficient of the square-wave modulation, square-wave modulation with L = 1 and δΦ independent of Ωc and Ωp.

## Acknowledgments

This work is supported by the National Natural Science Foundation of China (Grant No. 12205199, No. 12375023, No. 12204428, No. 12274272, No. 12274045 and No. 12347101), National Key Research and Development Program of China (Grants No. 2022YFA1404201), Guangdong Basic and Applied Basic Research Foundation (Grant No. 2025A1515011840), Natural Science Foundation of Top Talent of SZTU (grant No. GDRC202312), the Natural Science Foundation of Henan Province (Grant No. 242300421159) and Guangdong Provincial Quantum Science Strategic Initiative (No. GDZX2305006).

### Author Declarations — Conflict of Interest

The authors have no conflicts to disclose.

### Data Availability Statement

The data that support the findings of this study are available from the corresponding author upon reasonable request.

## References

1. A. Artusio-Glimpse, M. T. Simons, N. Prajapati, and C. L. Holloway, “Modern rf measurements with hot atoms: A technology review of rydberg atom-based radio frequency field sensors,” IEEE Microw. Mag. 23, 44–56 (2022).
2. J. Yuan, W. Yang, M. Jing, H. Zhang, Y. Jiao, W. Li, L. Zhang, L. Xiao, and S. Jia, “Quantum sensing of microwave electric fields based on rydberg atoms,” Rep. Prog. Phys. 86 (2023), 10.1088/1361-6633/acf22f.
3. J. A. Sedlacek, A. Schwettmann, H. Kuebler, R. Loew, T. Pfau, and J. P. Shaffer, “Microwave electrometry with rydberg atoms in a vapour cell using bright atomic resonances,” Nature Phys. 8, 819–824 (2012).
4. M. Jing, Y. Hu, J. Ma, H. Zhang, L. Zhang, L. Xiao, and S. Jia, “Atomic superheterodyne receiver based on microwave-dressed rydberg spectroscopy,” Nature Phys. 16, 911 (2020).
5. A. K. Mohapatra, T. R. Jackson, and C. S. Adams, “Coherent optical detection of highly excited rydberg states using electromagnetically induced transparency,” Phys. Rev. Lett. 98, 113003 (2007).
6. N. Thaicharoen, K. R. Moore, D. A. Anderson, R. C. Powel, E. Peterson, and G. Raithel, “Electromagnetically induced transparency, absorption, and microwave-field sensing in a rb vapor cell with a three-color all-infrared laser system,” Phys. Rev. A 100, 063427 (2019).
7. M. T. Simons, J. A. Gordon, C. L. Holloway, D. A. Anderson, S. A. Miller, and G. Raithel, “Using frequency detuning to improve the sensitivity of electric field measurements via electromagnetically induced transparency and autler-townes splitting in rydberg atoms,” Appl. Phys. Lett. 108 (2016), 10.1063/1.4947231.
8. H. Zhang, Y. Ma, K. Liao, W. Yang, Z. Liu, D. Ding, H. Yan, W. Li, and L. Zhang, “Rydberg atom electric field sensing for metrology, communication and hybrid quantum systems,” Sci. Bull. 69, 1515–1535 (2024).
9. L.-H. Zhang, Z.-K. Liu, B. Liu, Z.-Y. Zhang, G.-C. Guo, D.-S. Ding, and B.-S. Shi, “Rydberg microwave-frequency-comb spectrometer,” Phys. Rev. Appl. 18, 014033 (2022).
10. Y.-Y. Jau and T. Carter, “Vapor-cell-based atomic electrometry for detection frequencies below 1 khz,” Phys. Rev. Appl. 13, 054034 (2020).
11. B. Liu, L.-H. Zhang, Z.-K. Liu, Z.-Y. Zhang, Z.-H. Zhu, W. Gao, G.-C. Guo, D.-S. Ding, and B.-S. Shi, “Highly sensitive measurement of a megahertz rf electric field with a rydberg-atom sensor,” Phys. Rev. Appl. 18, 014045 (2022).
12. D.-S. Ding, Z.-K. Liu, B.-S. Shi, G.-C. Guo, K. Molmer, and C. S. Adams, “Enhanced metrology at the critical point of a many-body rydberg atomic system,” Nat. Phys. 18 (2022), 10.1038/s41567-022-01777-8.
13. A. P. Rotunno, S. Berweger, N. Prajapati, M. T. Simons, A. B. Artusio-Glimpse, C. L. Holloway, M. Jayaseelan, R. M. Potvliege, and C. S. Adams, “Detection of 3-300 mhz electric fields using floquet sideband gaps by “rabi matching” dressed rydberg atoms,” J. Appl. Phys. 134 (2023), 10.1063/5.0162101.
14. A. Osterwalder and F. Merkt, “Using high rydberg states as electric field sensors,” Phys. Rev. Lett. 82, 1831–1834 (1999).
15. C. Holloway, N. Prajapati, J. Sherman, A. Rüfenacht, A. Artusio-Glimpse, M. Simons, A. K. Robinson, D. L. L. Mantia, and E. Norrgard, “Electromagnetically induced transparency based rydberg-atom sensor for traceable voltage measurements,” AVS Quantum Sci. 4 (2022), 10.1116/5.0097746.
16. M. G. Bason, M. Tanasittikosol, A. Sargsyan, A. K. Mohapatra, D. Sarkisyan, R. M. Potvliege, and C. S. Adams, “Enhanced electric field sensitivity of rf-dressed rydberg dark states,” New J. Phys. 12 (2010), 10.1088/1367-2630/12/6/065015.
17. L. Ma, M. A. Viray, D. A. Anderson, and G. Raithel, “Measurement of dc and ac electric fields inside an atomic vapor cell with wall-integrated electrodes,” Phys. Rev. Appl. 18, 024001 (2022).
18. A. Duspayev, R. Cardman, D. A. Anderson, and G. Raithel, “High-angular-momentum rydberg states in a room-temperature vapor cell for dc electric-field sensing,” Phys. Rev. Res. 6, 023138 (2024).
19. L. Ma, E. Paradis, and G. Raithel, “Dc electric fields in electrode-free glass vapor cell by photoillumination,” Opt. Express 28, 3676–3685 (2020).
20. L.-T. Hsu, F. Wendler, and A. Grünebohm, “Electric field direction dependence of the electrocaloric effect in batio3,” Phys. Rev. Mater. 8, 094408 (2024).
21. M. Gedalin, “Electron scattering on small-scale electrostatic fields in the shock front,” Journal of Plasma Physics 90, 905900509 (2024).
22. Y. Han, C. He, P. Xu, Y. Zhao, T. Wang, and W. Li, “Phase-sensitive rydberg-atom interferometry with floquet electromagnetically induced transparency,” arXiv (2025), 2501.10989 [quant-ph].
23. W. Liu, L. Zhang, and T. Wang, “Atom-based power-frequency electric field measurement using the radio-frequency-modulated rydberg spectroscopy,” Chin. Phys. B 32 (2023), 10.1088/1674-1056/aca6db.
24. M. Scully and M. Zubairy, Quantum Optics (Cambridge University Press, 1997).
25. P. R. Berman and V. S. Malinovsky, Principles of laser spectroscopy and quantum optics (Princeton University Press, 2011).
26. J. Gea-Banacloche, Y.-q. Li, S.-z. Jin, and M. Xiao, “Electromagnetically induced transparency in ladder-type inhomogeneously broadened media: Theory and experiment,” Phys. Rev. A 51, 576–584 (1995).
27. X.-T. Lu, T. Wang, T. Li, C.-H. Zhou, M.-J. Yin, Y.-B. Wang, X.-F. Zhang, and H. Chang, “Doubly modulated optical lattice clock: Interference and topology,” Phys. Rev. Lett. 127, 033601 (2021).
28. J. A. Sedlacek, A. Schwettmann, H. Kuebler, R. Loew, T. Pfau, and J. P. Shaffer, “Microwave electrometry with rydberg atoms in a vapour cell using bright atomic resonances,” Nature Phys. 8, 819–824 (2012).
29. X.-H. He, B.-W. Li, and C.-X. Zhang, “Polarizabilities of high rydberg alkali atoms,” Acta Phys. Sin. 38, 1717–1721 (1989).
30. Z. Li, H. Yuan, Y. Cui, Z. Ding, and L. Zhao, “Measurement of distorted power-frequency electric field with integrated optical sensor,” IEEE Trans. Instrum. Meas. 68, 1132–1139 (2019).
31. W. Zhu, J. Guo, G. Zhang, D. Yao, S. Zhang, and S. Qian, “Research and design of power frequency electric field measurement system,” Procedia Comput. Sci. 155, 740–745 (2019).
32. H. Song, Y. Xiao, S. Hu, D. Xiao, B. Wang, Z. Shi, and H. Zhang, “Theoretical study on stark effect of rydberg atom in super low frequency electric field measurement,” IET Energy Syst. Integr. 6, 174–181 (2024).
