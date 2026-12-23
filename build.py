from pathlib import Path
import base64, json
css=Path('style.css').read_text()
data=base64.b64encode(Path('assets/room.jpg').read_bytes()).decode('ascii')
css=css.replace('__ROOM_IMAGE__', '"data:image/jpeg;base64,'+data+'"')
src=Path('card.js').read_text()
Path('dist/casa-dashboard.js').write_text('// Casa Dashboard — original Lovelace card, v0.2.0\n'+ 'const CASA_DASHBOARD_STYLE = '+json.dumps(css)+';\n'+src)
