import os
import kagglehub
import shutil

def download_with_kagglehub(target_dir="BreakHis_v1"):
    """
    Downloads BreakHis dataset using kagglehub.
    """
    print("Downloading BreakHis dataset via kagglehub...")
    try:
        # Using the slug from your provided image
        path = kagglehub.dataset_download("ambarish/breakhis")
        print(f"Dataset downloaded to: {path}")
        
        # Move/Link to the local backend folder for convenience
        if not os.path.exists(target_dir):
            print(f"Creating local directory link: {target_dir}")
            # Note: We can either copy or just use the path. 
            # For simplicity in training scripts, we'll try to sync it.
            # But kagglehub's path is already ready to use.
            
        return path
    except Exception as e:
        print(f"Error downloading with kagglehub: {e}")
        return None

if __name__ == "__main__":
    download_with_kagglehub()
