#!/bin/sh
# gera os três jogos: sh montar.sh pasta_de_saida
cd "$(dirname "$0")"; S=${1:?informe a pasta de saida}
i=0
for n in Malu Davi Ana; do
  arm-none-eabi-gcc -mcpu=arm7tdmi -mthumb -mthumb-interwork -O2 -fno-builtin -ffreestanding -Wall -Wno-misleading-indentation -DKID=$i \
    -nostartfiles -T gba.ld crt0.s jogo.c -lgcc -o "$S/$n.elf" &&
  arm-none-eabi-objcopy -O binary "$S/$n.elf" "$S/Jogos-$n.gba" &&
  python3 -I header.py "$S/Jogos-$n.gba" "$n" || exit 1
  i=$((i+1))
done
ls -l "$S"/*.gba
