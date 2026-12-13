from PIL import Image, ImageDraw

def make(size: int) -> Image.Image:
    S = 1024
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    # Blue rounded square
    d.rounded_rectangle((0, 0, S - 1, S - 1), radius=230, fill=(37, 99, 235, 255))
    white = (255, 255, 255, 255)
    # Lock shackle
    d.arc((300, 170, 724, 594), start=180, end=360, fill=white, width=74)
    d.rectangle((300, 380, 374, 520), fill=white)
    d.rectangle((650, 380, 724, 520), fill=white)
    # Lock body
    d.rounded_rectangle((232, 470, 792, 850), radius=84, fill=white)
    # Keyhole
    blue = (37, 99, 235, 255)
    d.ellipse((450, 580, 574, 704), fill=blue)
    d.rounded_rectangle((487, 660, 537, 770), radius=22, fill=blue)
    return img.resize((size, size), Image.LANCZOS)

for s in (16, 32, 48, 128):
    make(s).save(f"public/icons/icon{s}.png")
print("icons done")
