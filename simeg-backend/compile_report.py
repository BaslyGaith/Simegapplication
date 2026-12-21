import subprocess
import shutil
import os

# Configuration
project_dir = r"c:\Users\mgbasly\Desktop\PFE1"
screenshots_src = r"C:\Users\mgbasly\Desktop\Projet SIMEG\screenshots"
screenshots_dst = os.path.join(project_dir, "screenshots")
desktop = os.path.join(os.environ["USERPROFILE"], "Desktop")
output_pdf_name = "Rapport_PFE_SIMEG_Final.pdf"

def run():
    # 1. Sync screenshots
    print("Syncing screenshots...")
    if not os.path.exists(screenshots_dst):
        os.makedirs(screenshots_dst)
    
    for f in os.listdir(screenshots_src):
        src_file = os.path.join(screenshots_src, f)
        if os.path.isfile(src_file):
            shutil.copy2(src_file, os.path.join(screenshots_dst, f))
    
    # 2. Compile LaTeX
    print("Compiling LaTeX (Pass 1)...")
    # We run pdflatex twice for TOC/References
    cmd = ["pdflatex", "-interaction=nonstopmode", "rapport_pfe_simeg.tex"]
    
    try:
        process = subprocess.Popen(cmd, cwd=project_dir, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        stdout, stderr = process.communicate()
        print(stdout[-1000:]) # Show last 1000 chars of output
        
        if process.returncode != 0:
            print(f"Error during Pass 1: {stderr}")
            # return # Don't return, try to continue
            
        print("Compiling LaTeX (Pass 2)...")
        process = subprocess.Popen(cmd, cwd=project_dir, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        stdout, stderr = process.communicate()
        
        # 3. Move PDF to Desktop
        pdf_path = os.path.join(project_dir, "rapport_pfe_simeg.pdf")
        if os.path.exists(pdf_path):
            final_dst = os.path.join(desktop, output_pdf_name)
            shutil.copy2(pdf_path, final_dst)
            print(f"SUCCESS: Report generated at {final_dst}")
        else:
            print("ERROR: PDF file not found after compilation.")
            
    except Exception as e:
        print(f"An exception occurred: {e}")

if __name__ == "__main__":
    run()
