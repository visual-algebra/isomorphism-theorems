# Isomorphism theorems · Visual Algebra

Open [index.html](index.html) in a browser. The [single-file edition](dist/Isomorphism%20theorems.html) can be copied on its own. Both editions work offline.

The main page groups nine examples by theorem. Select a theorem heading to open its first example, or choose a theorem and group in the directory below. **Home** returns to the directory. **Examples** opens the Chapter 4 examples. **How to use** explains the current theorem. The circular arrow restores the starting example for the current tab. A magnifying glass enlarges an individual diagram and keeps its nodes interactive.

## Four classroom explorations

### Homomorphism theorem

Every homomorphic image is a quotient. The Homomorphism theorem identifies G/ker φ with im φ, even when that image is a proper subgroup of H.

**Overlay graphs** places the quotient vertices on their cosets and then maps them into the codomain. **Overlay tables** places a quotient label on each block and merges its entries. Select any stage below the animation to pause there.

Start with Q₈ → V₄. Select v to find its preimage {i, −i}. Switch to the Cayley tables to see the same coset in every block whose product maps to v. The row element multiplies the column element. **Animate map** merges each fiber, carries the quotient to the bottom of the triangle and embeds it in the codomain. Pause or drag the slider to study each step.

Select Q₈ → A₄ from **Examples**. Select ⟨x,z⟩ in the target lattice to see its full preimage. In the graph, select a faded vertex to see an empty preimage.

Changing a group starts with a map of largest possible image. Choose any images of the given generators to try another map. A failed choice displays two words that represent the same element of the domain but would map to different elements of the codomain. **How to use** lists all valid assignments for the current group pair.

Graph arrows multiply on the left. An undirected edge represents an involution. Matching fills identify pairs of opposite quaternions. Identity loops and repeated or inverse generator edges are omitted. For a proper image, faded generators complete the codomain graph.

### Correspondence theorem

In Dic₆ with N = ⟨r³⟩, compare ⟨r⟩ with ⟨s⟩. Select a subgroup containing N in any lattice. In the shoeboxes below, orange marks its elements. A teal outline follows the selected coset. Select a coset to see its contents alongside its label.

Choose C₄ ⋊ C₄ in **Examples**. Compare the three normal subgroups of order two. The quotients are D₄, Q₈ and C₄ × C₂. Dashed outlines connect conjugate subgroups. Turn on **Element conjugacy classes** to see which classes merge under projection. Blue shoeboxes contain central elements and red shoeboxes contain noncentral elements.

### Fraction theorem

Use **Subgroup lattices** for the SA₈ chain ⟨r⁴⟩ ≤ ⟨r²⟩ ≤ G. Select any subgroup and follow it across the diagrams. **Animate chopping** severs the edges crossing each interval boundary and drops the discarded subgroups. Pause at G/N to inspect the second chop. **Show group types** relabels the nodes by isomorphism type.

In **Nested shoeboxes**, select a red box or a vertex and follow its blue box. **Cayley graphs** shows the same elements grouped into vertices of two Cayley graphs. The ℤ₆ × ℤ₄ example uses two-digit coordinates, with N = ⟨30,02⟩ and H = ⟨30,01⟩.

### Diamond theorem

Select A and then B in the lattice. If A normalizes B, the highlighted intervals correspond by K ↦ KB. Select a pair on the right to find both nodes. When normalization fails, the app exhibits a conjugate of an element of B outside B.

Compare the two V₄ intervals in ℤ₂ × ℤ₆ and in Q₈ ⋊ C₉. In the order-72 example the generator of C₉ cycles i, j and k. This group is available for lattice views only.

## Development

- `algebra.js` defines the finite groups and computes their subgroups, conjugacy classes, maps and quotients. The type classifier covers the sections of this prototype catalogue.
- Edit shared geometry in the sibling `small-groups` app. Run `node sync-layouts.cjs` to refresh `layouts.js` or add `--check` to detect drift. Building with `node portable.cjs` refreshes it automatically when the sibling checkout is present.
- The importer uses Small Groups’ left action, verifies products and maps subgroups by membership. It uses the 6 × 4 factor basis of C₁₂ × C₂ for ℤ₆ × ℤ₄. Graphs retain the generator colors of the domain when tracing a map. Chopping and interval views preserve the parent positions. The order-72 group and its order-36 quotient use local sites in `draw.js`.
- `draw.js` renders the SVG diagrams. `views.js` assembles the four explorations. `app.js` holds the example choices, interactions and playback controls. `movies.js` draws the chops and overlays.
- `node portable.cjs` rebuilds the single-file edition with embedded [KaTeX fonts](fonts/LICENSE).
- `node --test test/algebra.test.cjs` checks all generator assignments, normal chains and ordered subgroup pairs.
- `node test/browser.cjs` checks the source and single-file editions with Playwright and Chrome. `node test/layout.cjs` checks lattice edges against unrelated node centers. `node test/preview.cjs home example:3` generates local previews.
