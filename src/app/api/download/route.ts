import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  BorderStyle,
} from "docx";

export async function POST(request: Request) {
  try {
    const { output, clientName, automationName } = await request.json();

    if (!output) {
      return new Response(JSON.stringify({ error: "No output to download" }), {
        status: 400,
      });
    }

    const now = new Date();
    const dateStr = now.toLocaleDateString("en-AU", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    // Parse the output text into structured paragraphs
    const paragraphs = parseOutputToDocx(output, clientName, automationName, dateStr);

    const doc = new Document({
      styles: {
        default: {
          document: {
            run: {
              font: "Calibri",
              size: 22, // 11pt
              color: "333333",
            },
            paragraph: {
              spacing: { after: 120 },
            },
          },
        },
      },
      sections: [
        {
          properties: {
            page: {
              margin: {
                top: 1440,
                right: 1440,
                bottom: 1440,
                left: 1440,
              },
            },
          },
          children: paragraphs,
        },
      ],
    });

    const buffer = await Packer.toBuffer(doc);
    const uint8 = new Uint8Array(buffer);

    const safeClient = clientName.replace(/[^a-zA-Z0-9]/g, "");
    const safeAutomation = automationName.replace(/[^a-zA-Z0-9]/g, "_");
    const filename = `${safeClient}_${safeAutomation}_${now.toISOString().slice(0, 10)}.docx`;

    return new Response(uint8, {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: errMsg }), { status: 500 });
  }
}

function parseOutputToDocx(
  text: string,
  clientName: string,
  automationName: string,
  dateStr: string
): Paragraph[] {
  const paragraphs: Paragraph[] = [];

  // Title
  paragraphs.push(
    new Paragraph({
      children: [
        new TextRun({
          text: `${clientName} — ${automationName}`,
          bold: true,
          size: 36,
          color: "1a1a1a",
          font: "Calibri",
        }),
      ],
      heading: HeadingLevel.TITLE,
      spacing: { after: 80 },
    })
  );

  // Subtitle with date
  paragraphs.push(
    new Paragraph({
      children: [
        new TextRun({
          text: `Generated ${dateStr} · Roly Poly Digital`,
          size: 20,
          color: "888888",
          font: "Calibri",
        }),
      ],
      spacing: { after: 400 },
    })
  );

  // Divider
  paragraphs.push(
    new Paragraph({
      border: {
        bottom: {
          color: "E0E0E0",
          space: 1,
          style: BorderStyle.SINGLE,
          size: 6,
        },
      },
      spacing: { after: 300 },
    })
  );

  // Parse the output line by line
  const lines = text.split("\n");

  for (const line of lines) {
    const trimmed = line.trim();

    // Main section headers (lines starting with ---)
    if (trimmed.startsWith("---") && trimmed.endsWith("---") && trimmed.length > 6) {
      continue; // Skip separator lines
    }

    // Script headers or major headers (ALL CAPS lines or lines starting with ##)
    if (trimmed.startsWith("## ")) {
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: trimmed.replace(/^##\s*/, ""),
              bold: true,
              size: 28,
              color: "1a1a1a",
              font: "Calibri",
            }),
          ],
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 400, after: 200 },
        })
      );
      continue;
    }

    if (trimmed.startsWith("# ")) {
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: trimmed.replace(/^#\s*/, ""),
              bold: true,
              size: 32,
              color: "1a1a1a",
              font: "Calibri",
            }),
          ],
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 400, after: 200 },
        })
      );
      continue;
    }

    if (trimmed.startsWith("### ")) {
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: trimmed.replace(/^###\s*/, ""),
              bold: true,
              size: 24,
              color: "444444",
              font: "Calibri",
            }),
          ],
          heading: HeadingLevel.HEADING_3,
          spacing: { before: 300, after: 150 },
        })
      );
      continue;
    }

    // Bold section labels (e.g., "HOOK (0-7s)", "BODY (7-30s)", etc.)
    if (/^[A-Z][A-Z\s&/]+(\(.*\))?:?\s*$/.test(trimmed) && trimmed.length < 60) {
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: trimmed,
              bold: true,
              size: 24,
              color: "E65100",
              font: "Calibri",
            }),
          ],
          spacing: { before: 300, after: 100 },
        })
      );
      continue;
    }

    // Script title lines (SCRIPT 1: "Title")
    if (/^SCRIPT\s+\d+/i.test(trimmed)) {
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: trimmed,
              bold: true,
              size: 28,
              color: "1a1a1a",
              font: "Calibri",
            }),
          ],
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 500, after: 200 },
        })
      );
      continue;
    }

    // Bullet points
    if (trimmed.startsWith("- ") || trimmed.startsWith("• ")) {
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: trimmed.replace(/^[-•]\s*/, ""),
              size: 22,
              color: "333333",
              font: "Calibri",
            }),
          ],
          bullet: { level: 0 },
          spacing: { after: 60 },
        })
      );
      continue;
    }

    // Numbered items
    if (/^\d+\.\s/.test(trimmed)) {
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: trimmed,
              size: 22,
              color: "333333",
              font: "Calibri",
            }),
          ],
          spacing: { after: 80 },
          indent: { left: 360 },
        })
      );
      continue;
    }

    // Separator lines
    if (/^[-=_]{3,}$/.test(trimmed)) {
      paragraphs.push(
        new Paragraph({
          border: {
            bottom: {
              color: "E0E0E0",
              space: 1,
              style: BorderStyle.SINGLE,
              size: 6,
            },
          },
          spacing: { before: 200, after: 200 },
        })
      );
      continue;
    }

    // Empty lines
    if (trimmed === "") {
      paragraphs.push(
        new Paragraph({
          children: [],
          spacing: { after: 80 },
        })
      );
      continue;
    }

    // Regular text — handle inline bold (**text**)
    const runs = parseInlineFormatting(trimmed);
    paragraphs.push(
      new Paragraph({
        children: runs,
        spacing: { after: 100 },
      })
    );
  }

  return paragraphs;
}

function parseInlineFormatting(text: string): TextRun[] {
  const runs: TextRun[] = [];
  const parts = text.split(/(\*\*[^*]+\*\*)/);

  for (const part of parts) {
    if (part.startsWith("**") && part.endsWith("**")) {
      runs.push(
        new TextRun({
          text: part.slice(2, -2),
          bold: true,
          size: 22,
          color: "333333",
          font: "Calibri",
        })
      );
    } else if (part) {
      runs.push(
        new TextRun({
          text: part,
          size: 22,
          color: "333333",
          font: "Calibri",
        })
      );
    }
  }

  return runs;
}
