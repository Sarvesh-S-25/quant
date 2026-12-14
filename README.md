# Hybrid QAOA: Max-Cut, one loop at a time

A visual architecture walkthrough of a hybrid quantum-classical algorithm (Track 5).

- **Live loop diagram**: a classical optimizer (CPU/GPU) proposes angles (γ, β). The quantum processor (QPU) runs the QAOA circuit for N shots, and the bitstring counts come back to be averaged into ⟨C⟩, which drives the next update.
- **Max-Cut on a real graph**: editable graph, presets, 4–8 qubits, exact statevector simulation sampled shot by shot, optional readout noise.
- **Every stage shown**: the parameterised circuit, the shot histogram, the aggregation and update maths (SPSA or finite-difference gradient), the convergence chart, and the p = 1 score landscape with the optimizer's path.
- **3D models of both machines**: mini live previews that expand to full explorable viewers.
  - `classical/` is a PC opened up part by part.
  - `quantum/` is a dilution-refrigerator lab with its control racks.

Plain static HTML with no build step. three.js loads from jsDelivr.

## Run locally
Serve the folder with any static server, for example `npx serve .`, then open the printed URL.

## Deploy
Import this repository in Vercel with the framework preset set to **Other**. There is no build command, and the output directory is the repository root.
