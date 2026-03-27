import sys
import subprocess

try:
    from PIL import Image
except:
    subprocess.check_call([sys.executable, "-m", "pip", "install", "Pillow"])
    from PIL import Image

def remove_bg(filename):
    try:
        img = Image.open(filename).convert("RGBA")
        datas = img.getdata()
        
        new_data = []
        for idx, item in enumerate(datas):
            r, g, b, a = item
            
            c1 = abs(r-204)<20 and abs(g-204)<20 and abs(b-204)<20
            c2 = abs(r-153)<20 and abs(g-153)<20 and abs(b-153)<20
            
            # Check pure white (for ult backgrounds and new single images)
            c3 = r>240 and g>240 and b>240
            
            if c1 or c2 or c3:
                new_data.append((255, 255, 255, 0))
            else:
                new_data.append(item)
                
        img.putdata(new_data)
        img.save(filename)
        print(f"Removed background from {filename}")
    except Exception as e:
        print(f"Failed {filename}: {e}")

images = [
    'lucky_sprite.png',
    'lucky_ult.png',
    'mandoo_sprite.png',
    'mandoo_ult.png',
    'boss_character.png',
    'enemy_basic.png',
    'enemy_fast.png',
    'enemy_tank.png',
    'pet_cat.png'
]
for f in images:
    remove_bg(f)
