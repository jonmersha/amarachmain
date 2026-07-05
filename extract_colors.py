import sys
from collections import Counter

try:
    from PIL import Image
except ImportError:
    import subprocess
    subprocess.check_call([sys.executable, "-m", "pip", "install", "Pillow"])
    from PIL import Image

def get_dominant_colors(image_path, num_colors=5):
    img = Image.open(image_path)
    img = img.convert("RGB")
    # Resize to speed up processing and group colors
    img = img.resize((150, 150))
    pixels = list(img.getdata())
    
    # Simple quantization: round color channels to multiples of 16 to group similar colors
    quantized = [(r//16*16, g//16*16, b//16*16) for r, g, b in pixels]
    counts = Counter(quantized)
    
    # Ignore pure white and near-white/black/grays if we want the actual brand colors
    def is_colorful(color):
        r, g, b = color
        if r > 240 and g > 240 and b > 240: return False
        if r < 15 and g < 15 and b < 15: return False
        # Filter grays
        if max(r,g,b) - min(r,g,b) < 20: return False
        return True

    colorful_counts = {k: v for k, v in counts.items() if is_colorful(k)}
    
    top_colors = Counter(colorful_counts).most_common(num_colors)
    
    print(f"Top colors for {image_path}:")
    for color, count in top_colors:
        hex_color = '#%02x%02x%02x' % color
        print(f"{hex_color} - count: {count}")

get_dominant_colors("src/assets/logo.jpg")
