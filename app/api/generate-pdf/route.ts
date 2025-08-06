import { PDFDocument, StandardFonts } from 'pdf-lib';
import { NextRequest, NextResponse } from 'next/server';

function formatSection(title: string, obj: any): string {
  if (!obj || typeof obj !== 'object') return `${title}: No data\n`;

  let text = `${title}:\n`;
  for (const key in obj) {
    if (Array.isArray(obj[key])) {
      text += `  ${key}: ${obj[key].filter(Boolean).join(', ')}\n`;
    } else if (typeof obj[key] === 'object') {
      text += `  ${key}:\n`;
      for (const subKey in obj[key]) {
        text += `    ${subKey}: ${obj[key][subKey] || '-'}\n`;
      }
    } else {
      text += `  ${key}: ${obj[key] || '-'}\n`;
    }
  }
  text += '\n';
  return text;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([600, 800]);
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

    const sections = [
      'stressSymptomChecklist',
      'dailyStressors',
      'stressManagementPlan',
      'stressfulLifeEvents',
      'resilientMindset',
      'perspectiveTool',
      'healthySelfTalk'
    ];

    let reportText = 'Workplace EQ Report\n\n';
    for (const section of sections) {
      reportText += formatSection(section, body[section]);
    }

    const fontSize = 10;
    const lines = reportText.split('\n');
    let y = page.getHeight() - 50;

    for (const line of lines) {
      if (y < 50) {
        y = page.getHeight() - 50;
        page.drawText('[Page break]', { x: 50, y, size: fontSize, font });
        break; // Keep simple: one-page version
      }
      page.drawText(line, { x: 50, y, size: fontSize, font });
      y -= 14;
    }

    const pdfBytes = await pdfDoc.save();

    return new NextResponse(pdfBytes, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="report.pdf"',
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to generate PDF' }, { status: 500 });
  }
}
