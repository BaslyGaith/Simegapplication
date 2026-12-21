import subprocess
import shutil
import os

# Configuration
project_dir = r"c:\Users\mgbasly\Desktop\PFE1"
desktop = r"C:\Users\mgbasly\Desktop"
final_dir = os.path.join(desktop, "Final one")
screenshots_src = os.path.join(project_dir, "screenshots")

files_to_copy = [
    "rapport_pfe_simeg.tex",
    "introduction_generale.tex",
    "conclusion_generale.tex",
    "chapitre1_etude_generale.tex",
    "chapitre2_analyse_preliminaire.tex",
    "chapitre3_release1.tex",
    "chapitre4_release2.tex",
    "chapitre5_release3.tex",
    "chapitre6_release4.tex"
]

def run_all():
    # 1. Compile LaTeX
    print("Compiling LaTeX (Pass 1)...")
    cmd = ["pdflatex", "-interaction=nonstopmode", "rapport_pfe_simeg.tex"]
    subprocess.run(cmd, cwd=project_dir, capture_output=True)
    
    print("Compiling LaTeX (Pass 2)...")
    subprocess.run(cmd, cwd=project_dir, capture_output=True)

    # 2. Setup Final Dir
    print(f"Ensuring directory exists: {final_dir}")
    if not os.path.exists(final_dir):
        os.makedirs(final_dir)

    # 3. Copy files
    for f in files_to_copy:
        try:
            shutil.copy2(os.path.join(project_dir, f), os.path.join(final_dir, f))
            print(f"Copied: {f}")
        except Exception as e:
            print(f"Error copying {f}: {e}")
    
    # Copy PDF
    pdf_src = os.path.join(project_dir, "rapport_pfe_simeg.pdf")
    # Also update on desktop
    pdf_desktop = os.path.join(desktop, "Rapport_PFE_SIMEG_Final.pdf")
    try:
        shutil.copy2(pdf_src, pdf_desktop)
    except:
        pass
        
    try:
        shutil.copy2(pdf_src, os.path.join(final_dir, "Rapport_PFE_SIMEG_Final.pdf"))
        print("Copied PDF")
    except Exception as e:
        print(f"Error copying PDF to Final one: {e}")

    # 4. Copy screenshots
    dst_shots = os.path.join(final_dir, "screenshots")
    if os.path.exists(dst_shots):
        shutil.rmtree(dst_shots, ignore_errors=True)
    try:
        shutil.copytree(screenshots_src, dst_shots)
        print("Copied screenshots")
    except Exception as e:
        print(f"Error copying screenshots: {e}")

    print(f"\nSUCCESS: Compilation done. Check '{final_dir}' folder.")

if __name__ == "__main__":
    run_all()
