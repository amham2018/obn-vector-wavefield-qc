# OBN Vector Wavefield QC

[GitHub Pages site](https://amham2018.github.io/obn-vector-wavefield-qc/)

A browser-based quality-control experiment for four-component ocean-bottom-node recordings. Change the node heading, vertical-channel delay or polarity, coupling resonance, source band, and noise. View any of eight azimuths and compare the estimated sensor errors with the inputs.

The orientation estimate projects pressure-correlated horizontal traces into radial and transverse components. Vertical lag and polarity come from signed normalized pressure–vertical cross-correlation. The estimated amplitude ratio is a least-squares gain at the selected lag. Review thresholds are editable in the source and serve as demonstration levels.

The synthetic data use a single isolated arrival, known source azimuths, and a scalar resonance gain. The first release does not ingest field gathers. A gain anomaly can indicate coupling or calibration and does not uniquely determine either.

The live URL is served once GitHub Pages is enabled for `main` at `/(root)`. See [LICENSE](LICENSE) for hosted-use terms.
