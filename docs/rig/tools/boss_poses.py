"""Preview boss joint rotations at a shared ground point, without game translation."""
from PIL import Image, ImageDraw
from assemble import chars, render, root, S, master


def contact_sheet():
    bosses = sorted((i for i, c in chars.items() if c.get('enemy') == 'big'),
                    key=lambda i: chars[i]['combat']['unlock'])
    width, height = master['canvas']
    sheet = Image.new('RGB', (width * 4, (height + 20) * len(bosses)), '#d5e5e7')
    draw = ImageDraw.Draw(sheet)
    for row, name in enumerate(bosses):
        rig = chars[name]
        strike = {k: v[2] for k, v in rig['motion'].items()}
        poses = {'Rest': {}, 'Wind-up': rig['prepare'],
                 'Half swing': {k: a / 2 for k, a in strike.items()}, 'Impact': strike}
        for col, (label, angles) in enumerate(poses.items()):
            x, y = col * width, row * (height + 20)
            draw.rectangle((x, y, x + width, y + 19), fill='#182d40')
            draw.text((x + 8, y + 4), name if not col else label, fill='white')
            ground = y + 20 + master['ground'][1]
            draw.line((x, ground, x + width, ground), fill='#97b6b6')
            art, left, top = render(name, offset=True, angles=angles)
            art.thumbnail((art.width // S, art.height // S), Image.Resampling.LANCZOS)
            sheet.paste(art, (x - round(left / S), y + 20 - round(top / S)), art)
    return sheet


if __name__ == '__main__':
    contact_sheet().save(root / 'boss-poses.png')
