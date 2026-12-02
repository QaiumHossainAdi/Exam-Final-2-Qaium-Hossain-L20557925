const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, ShadingType,
  AlignmentType, HeadingLevel, BorderStyle, PageBreak, LevelFormat } = require('docx');
const FONT = "Calibri";
const P = (runs, o = {}) => new Paragraph({ spacing: { after: 80, line: 252 }, ...o, children: (Array.isArray(runs) ? runs : [runs]).map(r => typeof r === 'string' ? new TextRun(r) : r) });
const B = t => new TextRun({ text: t, bold: true }), I = t => new TextRun({ text: t, italics: true });
const H = t => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] });
const bullet = runs => P(runs, { numbering: { reference: "b", level: 0 }, spacing: { after: 30, line: 252 } });
const img = (f, w, h) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 20 }, children: [new ImageRun({ type: "png", data: fs.readFileSync(f), transformation: { width: w, height: h } })] });
const cap = t => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 }, children: [new TextRun({ text: t, italics: true, size: 18, color: "444444" })] });
const W = [2900, 1500, 1200, 1500, 1700, 1300];  // sum 10100
const bd = { style: BorderStyle.SINGLE, size: 4, color: "BBBBBB" };
const cell = (t, i, head, hl) => new TableCell({ width: { size: W[i], type: WidthType.DXA }, borders: { top: bd, bottom: bd, left: bd, right: bd },
  shading: head ? { fill: "1F4E79", type: ShadingType.CLEAR, color: "auto" } : hl ? { fill: "FFF3CD", type: ShadingType.CLEAR, color: "auto" } : undefined,
  margins: { top: 30, bottom: 30, left: 80, right: 80 },
  children: [new Paragraph({ alignment: i ? AlignmentType.CENTER : AlignmentType.LEFT, children: [new TextRun({ text: t, size: 19, bold: head || hl, color: head ? "FFFFFF" : "000000" })] })] });
const rows = [
  ["Plan", "Model cost $/yr", "Avg inv $", "Sim. cost $/yr", "Sim. fill rate", "P(shelf > 320 ft)"],
  ["A  Unconstrained (Q, r)", "4,266", "8,823 ✗", "4,227", "100.0%", "100%"],
  ["B  Class/video method (EOQ + shelf)", "9,990", "2,634 ✗", "8,555", "98.7%", "31.0%"],
  ["C  Shelf + budget + safety stock", "9,056", "2,500 ✓", "8,660", "99.7%", "51.7%"],
  ["D  C + chance-constrained shelf", "9,340", "2,500 ✓", "8,974", "99.8%", "5.3%"]];
const table = new Table({ width: { size: 10100, type: WidthType.DXA }, columnWidths: W,
  rows: rows.map((r, k) => new TableRow({ children: r.map((t, i) => cell(t, i, k === 0, k === 4)) })) });

const body = [
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 }, children: [new TextRun({ text: "Multi-Item Store Inventory with Shelf-Space and Budget Limits under Random Demand", bold: true, size: 30, color: "1F4E79" })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: [new TextRun({ text: "Final Exam 2 — AI-assisted project  |  Qaium Hossain (L20557925)  |  AI tool: Claude (Anthropic) via Claude Code, Python 3 / NumPy / SciPy  |  Recording: Project_Recording_Inventory_Extension.mp4", size: 18, color: "555555" })] }),

  H("1. Topic and the extension"),
  P(["The class topic is the ", B("Economic Order Quantity (EOQ)"), " model, and the video extended it to a store with a ", I("limited shelf space"), " shared by several items (one Lagrange multiplier on space). I extended this well beyond the class example in four ways: (1) a ", B("second coupled constraint"), ": the average capital tied up in inventory may not exceed a $2,500 budget; (2) ", B("random daily demand"), " with 3–7-day lead times and lost-sales costs, so every item needs a reorder point and safety stock, and the safety stock itself uses shelf space and money; (3) the order quantity Q", new TextRun({ text: "i", subScript: true }), " and safety factor z", new TextRun({ text: "i", subScript: true }), " of six products are chosen ", B("jointly"), " with a two-multiplier Lagrangian relaxation (Page & Paul, 1976; Rosenblatt, 1981), checked against a general nonlinear solver (SLSQP); and (4) every plan is stress-tested in a ", B("300-run × 365-day Monte Carlo simulation"), ", which led to a chance-constrained refinement."]),
  P(["Model (per item, continuous-review (Q, r) policy): minimize Σ [K", new TextRun({ text: "i", subScript: true }), "D", new TextRun({ text: "i", subScript: true }), "/Q", new TextRun({ text: "i", subScript: true }), " + h", new TextRun({ text: "i", subScript: true }), "(Q", new TextRun({ text: "i", subScript: true }), "/2 + z", new TextRun({ text: "i", subScript: true }), "σ", new TextRun({ text: "Li", subScript: true }), ") + p", new TextRun({ text: "i", subScript: true }), "(D", new TextRun({ text: "i", subScript: true }), "/Q", new TextRun({ text: "i", subScript: true }), ")σ", new TextRun({ text: "Li", subScript: true }), "G(z", new TextRun({ text: "i", subScript: true }), ")] subject to shelf Σ f", new TextRun({ text: "i", subScript: true }), "(Q", new TextRun({ text: "i", subScript: true }), " + z", new TextRun({ text: "i", subScript: true }), "σ", new TextRun({ text: "Li", subScript: true }), ") ≤ 320 ft and budget Σ c", new TextRun({ text: "i", subScript: true }), "(Q", new TextRun({ text: "i", subScript: true }), "/2 + z", new TextRun({ text: "i", subScript: true }), "σ", new TextRun({ text: "Li", subScript: true }), ") ≤ $2,500, where G(z) is the standard normal loss function. The stationarity conditions give Q", new TextRun({ text: "i", subScript: true }), " = √[2D", new TextRun({ text: "i", subScript: true }), "(K", new TextRun({ text: "i", subScript: true }), " + p", new TextRun({ text: "i", subScript: true }), "σ", new TextRun({ text: "Li", subScript: true }), "G(z", new TextRun({ text: "i", subScript: true }), ")) / (h", new TextRun({ text: "i", subScript: true }), " + 2λf", new TextRun({ text: "i", subScript: true }), " + μc", new TextRun({ text: "i", subScript: true }), ")] and P(stockout) = Q", new TextRun({ text: "i", subScript: true }), "(h", new TextRun({ text: "i", subScript: true }), " + λf", new TextRun({ text: "i", subScript: true }), " + μc", new TextRun({ text: "i", subScript: true }), ")/(p", new TextRun({ text: "i", subScript: true }), "D", new TextRun({ text: "i", subScript: true }), "); λ and μ are found by nested bisection."]),

  H("2. How the AI tool was used"),
  P(["I gave Claude a structured prompt (Appendix, Fig. A1) describing the data, both constraints, the solution method, the comparison cases and the validation. It produced the full Python model, the solver, the simulator and the charts; I reviewed the code, corrected problems, and re-ran it. Figure 1 is the actual console output."]),
  img("shot_terminal.png", 560, 291),
  cap("Figure 1. Screenshot of the model run: scenario comparison, shadow prices, SLSQP cross-check, policy per item and simulation results."),

  H("3. Results"),
  table,
  new Paragraph({ spacing: { after: 60 }, children: [] }),
  img("fig_results.png", 640, 231),
  cap("Figure 2. Left: order quantities by plan. Right: distribution of each year's peak shelf occupancy over 300 simulated years."),
  bullet([B("The optimization is correct. "), "The Lagrangian and SLSQP give the same cost to the cent ($9,055.6/yr). Both shadow prices are positive: one more foot of shelf is worth ≈ $9.93/yr and one more budget dollar ≈ $2.29/yr, which tells the manager which resource to buy first."]),
  bullet([B("The class method is not enough. "), "Plan B fits the shelf but breaks the budget ($2,634 > $2,500) and, with no safety stock, has the lowest fill rate (98.7%). Ignoring both limits (A) is cheapest but needs 1,255 ft of shelf — almost four times what exists."]),
  bullet([B("The simulation found a flaw the AI did not flag. "), "Plan C satisfies the shelf constraint ", I("on average"), ", but because demand during lead time is random, stock on hand when an order arrives is sometimes above the planned safety stock, and the shelf overflowed in 51.7% of simulated years. Derating the shelf to 301 ft in the optimizer (plan D) cut overflow to 5.3% at about 3.6% more simulated cost than C, while keeping the budget and a 99.8% fill rate."]),

  H("4. Discussion — quality of the AI result"),
  P(["The quality was ", B("good but not hands-off"), ". Strengths: the AI derived the correct closed-form conditions, wrote clean, runnable code in minutes, and the answer matched an independent solver exactly. Weaknesses I had to fix: (i) the first run reported a plan as infeasible because the multiplier search interval was too narrow; (ii) the first chance-constraint loop was too slow and would not finish, so I replaced it with a bisection; (iii) chart labels overlapped; and (iv) most importantly, the AI treated a deterministic “expected peak” shelf constraint as if it guaranteed the shelf would never overflow — only the simulation showed this is false. The model is also limited by its assumptions (normal demand, fixed lead times, independent items, no quantity discounts or case-pack rounding beyond integer orders). Overall, the AI is a strong modeling assistant for going well beyond the textbook model, but the analyst must still verify, simulate and interpret the results."]),

  H("References"),
  P(["Page, E., & Paul, R. J. (1976). Multi-product inventory situations with one restriction. ", I("Journal of the Operational Research Society, 27"), "(4), 815–834. https://doi.org/10.1057/jors.1976.172"], { spacing: { after: 40 }, indent: { left: 360, hanging: 360 } }),
  P(["Rosenblatt, M. J. (1981). Multi-item inventory system with budgetary constraint: A comparison between the Lagrangian and the fixed cycle approach. ", I("International Journal of Production Research, 19"), "(4), 331–339."], { indent: { left: 360, hanging: 360 } }),

  new Paragraph({ children: [new PageBreak()] }),
  new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("Appendix — additional screenshots (supporting material, outside the 2-page write-up)")] }),
  img("shot_prompt.png", 560, 194),
  cap("Figure A1. Prompt given to the AI tool (Claude via Claude Code)."),
  img("shot_code.png", 560, 113),
  cap("Figure A2. Core of the AI-generated Lagrangian solver, after review."),
  img("frame.png", 480, 270),
  cap("Figure A3. Frame from the project recording (Project_Recording_Inventory_Extension.mp4, 1 min 31 s)."),
];

const doc = new Document({
  styles: { default: { document: { run: { font: FONT, size: 21 } } },
    paragraphStyles: [{ id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
      run: { font: FONT, size: 24, bold: true, color: "1F4E79" }, paragraph: { spacing: { before: 120, after: 50 }, keepNext: true, outlineLevel: 0 } }] },
  numbering: { config: [{ reference: "b", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 300, hanging: 220 } } } }] }] },
  sections: [{ properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1080, bottom: 1080, left: 1080, right: 1080 } } }, children: body }],
});
Packer.toBuffer(doc).then(b => fs.writeFileSync("../Qaium_Hossain_Final2_AI_Inventory_Project.docx", b));
