import shutil
import os

# Configuration
project_dir = r"c:\Users\mgbasly\Desktop\PFE1"
desktop = r"C:\Users\mgbasly\Desktop"
final_dir = os.path.join(desktop, "RAPPORT_SIMEG_V_FINALE")

# Folders to cleanup
to_cleanup = [
    "LIVRABLE_RAPPORT_SIMEG",
    "LIVRABLE_RAPPORT_SIMEG_FINAL",
    "LIVRABLE_RAPPORT_SIMEG_FINAL_NEW",
    "LIVRABLE_RAPPORT_SIMEG_FINAL_NEW_NEW"
]

# Files to copy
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

def cleanup_and_export():
    # 1. Cleanup
    for d in to_cleanup:
        path = os.path.join(desktop, d)
        if os.path.exists(path):
            try:
                shutil.rmtree(path, ignore_errors=True)
                print(f"Cleaned up: {d}")
            except:
                print(f"Could not fully clean {d}")

    # 2. Create Final Dir
    print(f"Creating final directory at {final_dir}...")
    if os.path.exists(final_dir):
        shutil.rmtree(final_dir, ignore_errors=True)
    os.makedirs(final_dir)

    # 3. Copy files
    for f in files_to_copy:
        src = os.path.join(project_dir, f)
        if not os.path.exists(src) and f == "Rapport_PFE_SIMEG_Final.pdf":
            src = os.path.join(desktop, f)
            
        if os.path.exists(src):
            shutil.copy2(src, os.path.join(final_dir, f))
            print(f"Copied: {f}")
        else:
            print(f"File missing: {f}")

    # 4. Copy screenshots
    src_shots = os.path.join(project_dir, "screenshots")
    dst_shots = os.path.join(final_dir, "screenshots")
    if os.path.exists(src_shots):
        shutil.copytree(src_shots, dst_shots)
        print("Copied: screenshots folder")

    print("\nDONE: Look for 'RAPPORT_SIMEG_V_FINALE' on your Desktop.")

if __name__ == "__main__":
    cleanup_and_export()
