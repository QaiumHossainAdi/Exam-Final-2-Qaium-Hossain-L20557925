const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } = require('docx');
const S = [
 ["Slide 1: Title", "Hello, I'm Qaium Hossain, ID L20557925. For Final Exam 2, I used the AI tool Claude to extend the class store-inventory problem: the EOQ model with a shelf-space limit."],
 ["Slide 2: Extension", "The class example had one shelf limit and fixed demand. I added a $2,500 budget limit and random daily demand, which means every product needs safety stock. The model chooses order sizes and safety stock for six products together, and I tested every plan in a 300-year simulation."],
 ["Slide 3: Prompt", "This is the structured prompt I gave the AI, listing the limits, the method and how to check the results."],
 ["Slide 4: Code", "Here's the solver the AI wrote. I reviewed it before running it."],
 ["Slide 5: Output", "With no limits, the plan needs four times our shelf space. The class method goes over budget. My model meets both limits, and a second solver gave exactly the same cost, $9,056 a year."],
 ["Slide 6: Chart", "The simulation found a problem. Because demand is random, my first plan overflowed the shelf in 52% of years. Planning with a smaller, 301-foot shelf cut that to about 5%."],
 ["Slide 7: Summary", "The final plan stays within budget and reaches a 99.8% fill rate, for about 5% more cost than the class method."],
 ["Slide 8: Conclusion", "The AI got the math right quickly, but I had to fix a search error, slow code and chart labels. It also missed the shelf-overflow problem, which only the simulation caught. My references are Page and Paul, 1976, and Rosenblatt, 1981. In short, AI is a fast assistant, but the analyst must still verify the results. Thank you."]];
const kids = [
 new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [new TextRun({ text: "Talking Script — AI Inventory Project Recording", bold: true, size: 32, color: "1F4E79" })] }),
 new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 }, children: [new TextRun({ text: "Qaium Hossain (L20557925)  |  Final Exam 2  |  Under 2 minutes (about 270 words)", size: 20, color: "555555" })] })];
for (const [h, t] of S) {
  kids.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(h)] }));
  kids.push(new Paragraph({ spacing: { after: 160, line: 300 }, children: [new TextRun(`"${t}"`)] }));
}
const doc = new Document({
  styles: { default: { document: { run: { font: "Calibri", size: 24 } } },
    paragraphStyles: [{ id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
      run: { font: "Calibri", size: 24, bold: true, color: "1F4E79" }, paragraph: { spacing: { before: 120, after: 40 }, keepNext: true, outlineLevel: 0 } }] },
  sections: [{ properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } }, children: kids }] });
Packer.toBuffer(doc).then(b => fs.writeFileSync("../Talking_Script_Recording.docx", b));
