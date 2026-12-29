# Isomorphism theorems · Visual Algebra

Open [index.html](index.html) in a browser. The [single-file edition](dist/Isomorphism%20theorems.html) can be copied on its own. Both editions work offline.

The homepage offers two starter examples per theorem. Expand **More** to see the remaining examples in menu order. Select a theorem heading to open its first example, or choose a theorem and group in the directory below. **Home** returns to the directory. **Examples** opens the examples grouped by theorem. **Compare examples** opens the [side-by-side gallery](index.html#compare). **How to use** explains the current theorem. The circular arrow restores the starting example for the current tab. A magnifying glass enlarges an individual diagram and keeps its nodes interactive.

The directory offers all 136 groups from [Small Groups](https://visual-algebra.github.io/small-groups/) and the two additive presentations ℤ₂ × ℤ₆ and ℤ₆ × ℤ₄. Every group is available for all four theorems. Wide lattices open in a scrollable view. Use **Fit lattice** to see the whole diagram. Hover over a subgroup or focus it with the keyboard to trace its immediate connections.

## Compare examples

[Explore all 16 comparisons](https://visual-algebra.github.io/isomorphism-theorems/#compare) or browse the [teaching notes](COMPARISONS.md).

- [Two ways to group 24 elements](index.html#compare/coordinates) pairs the Chapter 4 chain with another chain in ℤ₆ × ℤ₄. Select a red box on the left to locate the same four elements in a blue box on the right.
- [Two triangular prisms](index.html#compare/prisms) uses ⟨r⁶⟩ ≤ ⟨r³⟩ in C₁₂ × C₂ and D₁₂. Turn off the arrowheads, predict the directions, then reveal the two actions. The [Fraction menu](index.html#examples/fraction) also includes the [Q₃₂ cube](index.html#example/32).
- [Permuting four lines](index.html#compare/lines) shows the images A₄ and S₄ as a truncated tetrahedron and a truncated cube. Select a permutation to see the matrix lifts. Both maps act on row vectors by right multiplication and fix the fifth letter.
- [Three groups of order 64](index.html#compare/order64) compares C₁₆ × C₄ with the two semidirect products specified by bab⁻¹ = aᵏ for k = 5 and 9. Toggle **Centers** to see G, ⟨a⁴⟩ and ⟨a²,b²⟩, of orders 64, 4 and 16 respectively. Select a subgroup to highlight corresponding covers in all three lattices.

## Saving an animation

Start **Overlay graphs**, **Animate map**, **Overlay tables**, **Animate chopping** or **Animate diamond**, then select **Export** on the playback bar. The download includes the whole animation and preserves the current labels and colors. Choose **MP4 video** for 1920 × 1080 playback or **Animated GIF** for a continuous loop. Both formats pause briefly at each end. MP4 appears when the browser can encode H.264. The browser creates the file locally, including when using the standalone edition.

## Four classroom explorations

### Homomorphism theorem

Every homomorphic image is a quotient. The Homomorphism theorem identifies G/ker φ with im φ, even when that image is a proper subgroup of H.

**Overlay graphs** places the quotient vertices on their cosets and then maps them into the codomain. **Overlay tables** places a quotient label on each block and merges its entries. Select any stage below the animation to pause there.

Start with Q₈ ↠ V₄. Select v to find its preimage {i, −i}. Switch to the Cayley tables to see the same coset in every block whose product maps to v. The row element multiplies the column element. **Animate map** merges each fiber, carries the quotient to the bottom of the triangle and embeds it in the codomain. Pause or drag the slider to study each step.

Select Q₈ → A₄ from **Examples**. Select the Klein four-subgroup in the target lattice to see its full preimage. In the graph, select a faded vertex to see an empty preimage.

Changing a group starts with a map of largest possible image. Choose any images of the given generators to try another map. A failed choice displays two words that represent the same element of the domain but would map to different elements of the codomain. **How to use** lists valid assignments for the current group pair in batches of 48.

Graph arrows multiply on the right. An undirected edge represents an involution. Each group uses the default generators, gray nodes, edge colors and arrow tips from Small Groups. The highlights track the homomorphism, even when the image of a generator is not a standard generator of the codomain. Faded vertices lie outside the image.

### Correspondence theorem

In Dic₆ with N = ⟨r³⟩, compare ⟨r⟩ with ⟨s⟩. Select a subgroup containing N in any lattice. In the shoeboxes below, orange marks its elements. A teal outline follows the selected coset. Select a coset to see its contents alongside its label.

For normal H, the readout shows H ⊴ G and H/N ⊴ G/N. Otherwise a violet underline marks the normalizer in each lattice. For ⟨s⟩ in Dic₆ the underline falls on the selected subgroup itself. In the C₄ ⋊ C₄ example, the normalizer of ⟨b⟩ is the larger subgroup ⟨a², b⟩.

Choose C₄ ⋊ C₄ in **Examples**. Compare the three normal subgroups of order two. The quotients are D₄, Q₈ and C₄ × C₂. Dashed outlines connect conjugate subgroups. Turn on **Element conjugacy classes** to see which classes merge under projection. Each group has one box divided into classes. Purple marks central elements and orange marks the other classes.

### Fraction theorem

Use **Subgroup lattices** for the SA₈ chain ⟨r⁴⟩ ≤ ⟨r²⟩ ≤ G. Select any subgroup and follow it across the diagrams. **Animate chopping** severs the edges crossing each interval boundary and drops the discarded subgroups. Pause at G/N to inspect the second chop. **Show group types** relabels the nodes by isomorphism type.

In **Nested shoeboxes**, select a red box or a vertex and follow its blue box. **Cayley graphs** shows the same elements grouped into vertices of two Cayley graphs. The ℤ₆ × ℤ₄ example uses two-digit coordinates, with N = ⟨30,02⟩ and H = ⟨30,01⟩.

Compare the two paths from Q₈ ⋊ C₉ to A₄ in **Examples**. Fraction starts with ⟨s³⟩ and goes through [SL₂(ℤ₃)](index.html#example/34). Correspondence starts with ⟨−1⟩ and shows how the full center maps to the center of [V₄ ⋊ C₉](index.html#example/35).

### Diamond theorem

Select A and then B in the lattice. If A normalizes B, the highlighted intervals correspond by K ↦ KB. Select a pair on the right to find both nodes. When normalization fails, the app exhibits a conjugate of an element of B outside B.

Try **Animate diamond** in Dic₆ × C₂. The two copies of the C₄ × C₂ lattice have the same shape. Watch all eight blue subgroups slide onto their green partners. Select **Overlay** to pause where the lattices coincide or **Matched pairs** to compare the two names at each site. Drag the slider to run the correspondence backward.

Compare the two V₄ intervals in C₆ × C₂ and in Q₈ ⋊ C₉. In the order-72 example the generator of C₉ cycles i, j and k.

## Development

- `node sync-layouts.cjs` takes a one-way snapshot of the algebra, catalog and rendering code in the sibling `small-groups` checkout. Use `node sync-layouts.cjs --check` to detect changes without writing files. Ordinary builds use the saved snapshot and leave both projects’ layouts untouched.
- `algebra.js` uses the catalog’s group operations and matches subgroups by membership. It enumerates valid maps by matching quotients to isomorphic subgroups, largest images first.
- `draw.js` preserves native SVG paths, labels, font sizes and positions. It adds theorem-specific highlights and coset labels. Chopping keeps the surviving subgroups at the parent sites. The order-36 quotient V₄ ⋊ C₉ uses the same lattice sites in both apps as the subgroups containing ⟨−1⟩ in Q₈ ⋊ C₉.
- `views.js` assembles the four explorations, `app.js` handles navigation and controls, and `movies.js` animates chops and overlays.
- `node portable.cjs` refreshes the CSS and fonts used in exported frames and rebuilds the single-file edition with embedded [KaTeX fonts](fonts/LICENSE).
- `node test/export.cjs` checks cancellation and scrubbing, then downloads and decodes a video and an animated GIF in Chrome.
- `node --test test/algebra.test.cjs` checks the chapter’s generator assignments and the entire catalog’s normal chains, ordered subgroup pairs and quotient identifications.
- `node test/browser.cjs` checks both editions in Chrome with Playwright. `node test/layout.cjs` checks for new label crossings and verifies that interval positions are preserved. With the sibling checkout available, `node test/parity.cjs` compares each default graph and lattice with the live Small Groups app.

## View TikZ

Choose **View TikZ** on a diagram to copy its editable picture or download a standalone TeX document. **Generic TikZ** uses `tikz` and `amssymb`. Choose **visualalgebra.sty** for the book’s notation and colors. Download the package beside the standalone file and put it in the same folder as your document. Both formats work offline.
