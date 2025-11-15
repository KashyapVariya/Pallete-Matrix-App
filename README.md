# Pallet Fee — postcode- and pallet-count based surcharge

Overview
- This app calculates how many pallets an order requires and applies an additional pallet surcharge at checkout based on the delivery postcode (ZIP/postal code) and the computed pallet count.

Key behavior
- Per-product pallet thresholds: each product has a predefined quantity threshold that determines how many units fit on a single pallet (for example: 1–30 units = 1 pallet, 31–60 = 2 pallets).
- Products cannot share pallets: pallets are calculated per product independently; different products cannot be placed on the same pallet.
- Order-level pallet total: the app sums pallets across all products to compute the overall pallet count for the order.
- Cart UI: the total number of pallets appears as a single separate line item in the cart and updates dynamically as quantities change.
- Postcode-based pricing: shipping/surcharge rules map postcode (individual codes or ranges) and pallet count to a fee (fixed or percentage), which is applied to the order at checkout.

Highlights
- Dynamic pallet calculation per product (no mixing of products on a pallet)
- Real-time cart display showing total pallets as one separate product line
- Postcode-to-fee mapping supports both fixed and percentage rules for each pallet count
- Configurable thresholds and fee tables for easy admin updates

Features
- Per-product pallet threshold configuration (units per pallet)
- Automatic pallet count calculation across the cart
- Single cart line for pallets that updates as quantities change
- Postcode/zone based fee table keyed by pallet count
- Support for fixed and percentage-based surcharges
- Theme extension support for minimal storefront / cart UI integration

