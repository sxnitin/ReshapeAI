[README.md](https://github.com/user-attachments/files/36439096/README.md)
<div align="center">

# Reshape AI

### One creative. Every placement.

Intelligent AI-powered creative adaptation for multi-channel advertising.

![Generative AI](https://img.shields.io/badge/Generative_AI-18181B?style=for-the-badge)
![Creative Automation](https://img.shields.io/badge/Creative_Automation-18181B?style=for-the-badge)
![AdTech](https://img.shields.io/badge/AdTech-18181B?style=for-the-badge)

[Overview](#overview) · [Features](#key-features) · [Architecture](#architecture) · [Getting Started](#getting-started) · [Roadmap](#roadmap)

</div>

---

<!-- Add a product screenshot here once available:
![Reshape AI product preview](./docs/assets/product-preview.png)
-->

## Overview

**Reshape AI** is an AI-powered creative adaptation tool designed to transform a single master advertising creative into multiple placement-ready formats while preserving its messaging, visual hierarchy and brand identity.

Traditional resizing relies on cropping, stretching or manually rebuilding layouts. Reshape AI takes a different approach: **adapt the composition, not just the canvas.** It combines aspect-ratio-specific generation instructions with geometric post-processing to address the creative production bottleneck in multi-channel advertising.

Built for performance marketers, creative teams, agencies and e-commerce brands.

## The problem

Every new advertising placement introduces a different canvas, layout constraint and creative requirement. Scaling one winning creative across multiple channels often means repeating the same design work.

| Traditional resizing | Reshape AI's approach |
| --- | --- |
| Manual layout reconstruction | Context-aware creative adaptation |
| Cropped headlines and products | Content preservation instructions |
| Stretched or distorted visuals | Ratio-specific composition |
| Repetitive placement-level design | Reusable adaptation workflow |
| Limited native generation ratios | Geometric post-processing |

## Key features

- **Master creative workflow** — Start with a single source image as the visual reference for every adaptation.
- **Intelligent layout adaptation** — Instruct the image model to reorganise visual elements around the target canvas rather than simply stretch the source.
- **Brand-aware generation** — Prioritise preservation of product appearance, copy, colours, typography and visual hierarchy.
- **Ratio-specific prompt compilation** — Tailor composition instructions to the selected output format.
- **Precision cropping strategy** — Produce unsupported aspect ratios inside a compatible generation canvas, then crop to the required geometry.
- **Multi-placement production** — Support a consistent creative workflow across common advertising formats.

## Supported formats

| Aspect ratio | Example resolution | Common use case |
| :---: | :---: | --- |
| **1:1** | 1080 × 1080 | Square feed ads |
| **4:5** | 1080 × 1350 | Portrait feed ads |
| **9:16** | 1080 × 1920 | Stories and Reels |
| **16:9** | 1920 × 1080 | Landscape placements |
| **1.91:1** | 1200 × 628 | Wide display and feed ads |

*Resolutions are illustrative export targets; actual output dimensions depend on the implementation and image provider.*

## Architecture

The following diagram describes the intended creative adaptation pipeline at a conceptual level.

```mermaid
flowchart TD
    A[Master creative] --> C[Prompt compiler]
    B[Target aspect ratio] --> C
    C --> D[Ratio and brand constraints]
    D --> E[Generative image engine]
    E --> F{Native ratio supported?}
    F -->|Yes| H[Output preparation]
    F -->|No| G[Geometric cropping]
    G --> H
    H --> I[Creative preview and review]
    I --> J[Placement-ready asset]
```

### 01 — Source creative ingestion

The original creative acts as the reference for product appearance, brand identity, messaging and composition. The target aspect ratio determines the layout constraints for the new asset.

### 02 — Ratio-aware prompt compilation

Format-specific instructions guide the image model on content preservation, element positioning, spacing and visual hierarchy. A vertical placement requires a different composition strategy from a wide landscape placement.

### 03 — Generative adaptation

The image model reconstructs the creative around the requested layout. Unlike pixel-level resizing, the goal is to adapt the relationships between visual elements while retaining the original advertising intent.

### 04 — Geometric post-processing

For a target ratio that is not natively supported, generate the creative inside a compatible enclosing canvas and remove the unused area through deterministic cropping.

For example, a **1.91:1** creative can be generated within a **16:9** canvas, with unused space above and below the intended creative region.

For a centred crop with source dimensions `W × H` and target ratio `r`:

```text
If W / H < r:
    crop_width  = W
    crop_height = round(W / r)
Else:
    crop_width  = round(H * r)
    crop_height = H

crop_x = floor((W - crop_width) / 2)
crop_y = floor((H - crop_height) / 2)
```

This makes the crop geometry predictable. Generative placement and content fidelity still require visual review.

### 05 — Review and export

Inspect the generated creative for copy accuracy, product fidelity, composition and placement suitability before using it in a live campaign.

## Design principles

| Principle | Purpose |
| --- | --- |
| **Adapt, don't stretch** | Preserve the intent of the original design. |
| **Brand fidelity first** | Minimise unintended changes to copy and visual identity. |
| **AI for composition, geometry for precision** | Separate probabilistic generation from deterministic image operations. |
| **Human-in-the-loop** | Keep final creative approval with the user. |
| **Placement-aware output** | Design around the destination, not just the source image. |

## Getting started

<!-- Maintainer: replace this section with the verified repository URL, runtime requirements, dependency installation commands, environment variable names and development/build commands before publishing. -->

Local setup instructions will be documented alongside the repository's runtime and image-provider configuration.

Never commit API keys or other credentials to the repository. Store secrets in an appropriate local environment configuration or server-side secret store.

## Roadmap

Potential extensions to the creative adaptation workflow:

- [ ] Batch creative adaptation across multiple source images
- [ ] Custom aspect ratio presets
- [ ] Interactive safe-zone controls
- [ ] Bring Your Own Key (BYOK) configuration
- [ ] Automated creative quality checks
- [ ] Bulk export and placement-specific naming

## Limitations

Generative image models may introduce unintended changes to text, logos, product details or layout. Reshape AI's adaptation instructions are designed to minimise these issues, not guarantee pixel-perfect preservation. Final assets should be reviewed before publication.

## Author

**Nitin Shetty** — Product Manager & Product Builder

Built at the intersection of AdTech, generative AI and creative automation.

---

<div align="center">

**Less repetitive design. More creative scale.**

Reshape AI

</div>
