import sys
p, titulo = sys.argv[1], sys.argv[2]
r = bytearray(open(p, 'rb').read())
r[0xA0:0xAC] = titulo.upper().encode().ljust(12, b'\0')[:12]
r[0xAC:0xB2] = b'FAMI00'
r[0xB2] = 0x96
r[0xBD] = (-sum(r[0xA0:0xBD]) - 0x19) & 0xFF
r += bytes(-len(r) % 1024)
open(p, 'wb').write(r)
