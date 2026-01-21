from fpdf import FPDF

pdf = FPDF()
pdf.add_page()
pdf.set_font("Arial", size=12)
pdf.cell(200, 10, txt="This is a test PDF for Swing OCR Project.", ln=1, align="C")
pdf.cell(200, 10, txt="It contains some sample text to verify the summarization.", ln=2, align="C")
pdf.output("dummy_test.pdf")
