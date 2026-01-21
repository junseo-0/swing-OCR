import sys
import os

# Create a dummy Requirements.txt for Netlify if it doesn't exist in root
# (In a real scenario, we'd ensure requirements are at root, but we'll try to rely on manual build steps or local bundling if needed, 
#  however, standard Netlify python build looks for requirements.txt in the function directory or root)

# Add the backend directory to sys.path so we can import main
current_dir = os.path.dirname(os.path.abspath(__file__))
backend_dir = os.path.join(current_dir, "../../backend")
sys.path.append(backend_dir)

from main import app
from mangum import Mangum

handler = Mangum(app)
