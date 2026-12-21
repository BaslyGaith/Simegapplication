import shutil
import os

# Configuration
project_dir = r"c:\Users\mgbasly\Desktop\PFE1"
desktop = os.path.join(os.environ["USERPROFILE"], "Desktop")
export_dir_base = os.path.join(desktop, "LIVRABLE_RAPPORT_SIMEG_FINAL")

# Files to export
files_to_copy = [
    "rapport_pfe_simeg.tex",
    "introduction_generale.tex",
    "conclusion_generale.tex",
    "chapitre1_etude_generale.tex",
    "chapitre2_analyse_preliminaire.tex",
    "chapitre3_release1.tex",
    "chapitre4_release2.tex",
    "chapitre5_release3.tex",
    "chapitre6_release4.tex",
    "Rapport_PFE_SIMEG_Final.pdf"
]

def perform_copy(target_dir):
    print(f"Exporting to {target_dir}...")
    if not os.path.exists(target_dir):
        os.makedirs(target_dir)

    for f in files_to_copy:
        src_path = os.path.join(project_dir, f)
        if not os.path.exists(src_path) and f == "Rapport_PFE_SIMEG_Final.pdf":
             src_path = os.path.join(desktop, f)
             
        if os.path.exists(src_path):
            shutil.copy2(src_path, os.path.join(target_dir, f))
            print(f"Copied: {f}")

    src_screenshots = os.path.join(project_dir, "screenshots")
    dst_screenshots = os.path.join(target_dir, "screenshots")
    if os.path.exists(src_screenshots):
        if os.path.exists(dst_screenshots):
            shutil.rmtree(dst_screenshots, ignore_errors=True)
        shutil.copytree(src_screenshots, dst_screenshots)
        print("Copied: screenshots folder")
    
    print(f"\nSUCCESS: All files packaged in {target_dir}")

def export():
    # Try multiple names until one works (not locked)
    for suffix in ["", "_NEW", "_V3", "_FINAL_VERSION"]:
        target = export_dir_base + suffix
        try:
            if os.path.exists(target):
                shutil.rmtree(target)
            perform_copy(target)
            return # Success
        except Exception as e:
            print(f"Could not use {target} (locked or error): {e}")
            continue

if __name__ == "__main__":
    export()
