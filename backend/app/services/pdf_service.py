from fpdf import FPDF

class PDFReport(FPDF):
    def header(self):
        self.set_font('Arial', 'B', 15)
        self.cell(0, 10, 'Glaucoma Detection - Medical Report', 0, 1, 'C')
        self.ln(10)

def create_pdf(diagnosis: str, confidence: str, doctor_note: str) -> str:
    """Generates a PDF report and saves it to the disk."""
    pdf = PDFReport()
    pdf.add_page()
    pdf.set_font("Arial", size=12)
    
    pdf.cell(200, 10, txt=f"Diagnosis: {diagnosis}", ln=True)
    pdf.cell(200, 10, txt=f"Confidence Score: {confidence}%", ln=True)
    pdf.ln(10)
    
    pdf.set_font("Arial", 'B', 12)
    pdf.cell(200, 10, txt="AI Doctor's Note:", ln=True)
    pdf.set_font("Arial", size=12)
    
    # Handle unicode safely for FPDF
    try:
        clean_text = doctor_note.encode('latin-1', 'replace').decode('latin-1')
        pdf.multi_cell(0, 10, txt=clean_text)
    except Exception:
        pdf.multi_cell(0, 10, txt="Note: Report text contains special characters supported in web view.")
        
    filename = "report.pdf"
    pdf.output(filename)
    return filename